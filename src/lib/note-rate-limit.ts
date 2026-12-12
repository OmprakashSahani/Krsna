import { createHash } from "node:crypto";
import { getCache } from "@vercel/functions";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Notes allowed per visitor in any rolling hour.
export const NOTES_PER_HOUR = 3;
const WINDOW_MS = 60 * 60 * 1000;

// The count lives in Upstash Redis, shared by every copy of the function in every region. Its variables are
// added by connecting Upstash for Redis to the Vercel project (Storage). Until then, or if Upstash cannot be
// reached, Vercel's Runtime Cache keeps the count instead: shared within a region (in memory when run locally).
let upstash: { url: string; limiter: Ratelimit } | null = null;
function upstashLimiter() {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  if (upstash?.url !== url) {
    upstash = { url, limiter: new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(NOTES_PER_HOUR, "1 h"), prefix: "note" }) };
  }
  return upstash.limiter;
}

const cache = getCache({ namespace: "note-rate-limit" });

async function runtimeCacheLimit(key: string, now: number): Promise<number | null> {
  const stored = await cache.get(key);
  const sent = Array.isArray(stored) ? stored.filter((time): time is number => typeof time === "number" && now - time < WINDOW_MS) : [];
  if (sent.length >= NOTES_PER_HOUR) return Math.min(...sent) + WINDOW_MS;
  await cache.set(key, [...sent, now], { ttl: WINDOW_MS / 1000, name: "note-rate-limit" });
  return null;
}

export type NoteLimit = { allowed: true } | { allowed: false; retryAfterSeconds: number };

// Counts this attempt and says whether it may go ahead. Each visitor is a hash of their IP address, so no address
// is stored. Without an IP (only off Vercel), or if both stores fail, the note is allowed: a fault in the counter
// should never block a real visitor.
export async function checkNoteLimit(ip: string | undefined, now = Date.now()): Promise<NoteLimit> {
  if (!ip) return { allowed: true };
  const key = createHash("sha256").update(`note:${ip}`).digest("hex");
  const blocked = (resetAt: number): NoteLimit => ({ allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now) / 1000)) });
  const limiter = upstashLimiter();
  if (limiter) {
    try {
      const { success, reset } = await limiter.limit(key);
      return success ? { allowed: true } : blocked(reset);
    } catch {
      // Fall through to the Runtime Cache.
    }
  }
  try {
    const resetAt = await runtimeCacheLimit(key, now);
    return resetAt === null ? { allowed: true } : blocked(resetAt);
  } catch {
    return { allowed: true };
  }
}
