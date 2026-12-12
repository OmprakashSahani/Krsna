import { ipAddress } from "@vercel/functions";
import { isValidNoteEmail } from "@/lib/contact";
import { checkNoteLimit } from "@/lib/note-rate-limit";

const MAX_MESSAGE_LENGTH = 3000;
const MAX_BODY_BYTES = 20000;

function failure(status: number, error = "send_failed", headers: Record<string, string> = {}) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function sent() {
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return failure(415, "invalid_request");
  }
  const origin = request.headers.get("origin");
  const requestUrl = new URL(request.url);
  // Next.js can normalize the URL host to its internal hostname; Host retains the browser's destination.
  const requestOrigin = `${requestUrl.protocol}//${request.headers.get("host") ?? requestUrl.host}`;
  if ((origin && origin !== requestOrigin) || request.headers.get("sec-fetch-site") === "cross-site") {
    return failure(403, "invalid_request");
  }
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return failure(413, "invalid_request");

  let payload: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return failure(400, "invalid_request");
    const decoder = new TextDecoder();
    let body = "";
    let bytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > MAX_BODY_BYTES) {
          await reader.cancel();
          return failure(413, "invalid_request");
        }
        body += decoder.decode(value, { stream: true });
      }
      payload = JSON.parse(body + decoder.decode());
    } finally {
      reader.releaseLock();
    }
  } catch {
    return failure(400, "invalid_request");
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return failure(400, "invalid_message");

  // 1. The honeypot: a field people never see, so only a bot fills it. Pretend it was sent, and send nothing.
  if ("website" in payload && payload.website !== "" && payload.website != null) return sent();

  // 2. At most 3 notes per visitor per hour.
  const limit = await checkNoteLimit(ipAddress(request));
  if (!limit.allowed) return failure(429, "rate_limited", { "Retry-After": String(limit.retryAfterSeconds) });

  // 3. Check the inputs here too: the browser's checks are easy to skip. A note is 1–3,000 characters once
  // trimmed; the email is optional, and when given must look like one (at most 254 characters).
  const message = "message" in payload && typeof payload.message === "string" ? payload.message.trim() : "";
  if (Object.keys(payload).some((key) => key !== "message" && key !== "email" && key !== "website")
    || !message || message.length > MAX_MESSAGE_LENGTH) {
    return failure(400, "invalid_message");
  }
  const suppliedEmail = "email" in payload ? payload.email : "";
  if (typeof suppliedEmail !== "string") {
    return failure(400, "invalid_email");
  }
  const email = suppliedEmail.trim();
  if (!isValidNoteEmail(email)) {
    return failure(400, "invalid_email");
  }

  // 4. Send. These values are server-only; delivery stays unavailable until all three are configured.
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  if (!apiKey || !to || !from) return failure(503, "unavailable");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [to], subject: "New portfolio note",
        text: `Message:\n${message}\n\nReply email:\n${email || "Anonymous"}`,
        ...(email ? { reply_to: email } : {}),
      }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (!response.ok) return failure(502);
    const result = await response.json();
    if (typeof result?.id !== "string" || !result.id) return failure(502);
    return sent();
  } catch {
    return failure(502);
  }
}
