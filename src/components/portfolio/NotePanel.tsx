"use client";

import { useEffect, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react";
import { nowEmail } from "@/data/now";
import { EMAIL_ERROR, isValidNoteEmail } from "@/lib/contact";
import styles from "./panels.module.css";

type FormState = "idle" | "submitting" | "success" | "error";
const NOTE_LIMIT = 3000;
export const RATE_LIMITED = "Too many notes. Please try again in an hour.";
export const MESSAGE_ERROR = "Please write a note (up to 3,000 characters).";
export const NOTE_SENT = "Thanks, your note reached me. If you left an email, I’ll reply within a few days.";
export type NotePanelHandle = { prepare: () => void };

export function NotePanel({ ref }: { ref?: Ref<NotePanelHandle> }) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const emailInput = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // The honeypot; see the hidden field below.
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");

  useEffect(() => () => { pending.current?.abort(); }, []);
  useImperativeHandle(ref, () => ({ prepare() {
    if (state === "success") { setState("idle"); setError(""); }
  } }), [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || state === "success") return;
    if (!message.trim() || message.length > NOTE_LIMIT) {
      setError(message.trim() ? "Please keep your note to 3000 characters or fewer." : "Please write a note first.");
      setState("error");
      textarea.current?.focus();
      return;
    }
    const visitorEmail = email.trim();
    if (!isValidNoteEmail(visitorEmail)) {
      setError(EMAIL_ERROR);
      setState("error");
      emailInput.current?.focus();
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    setState("submitting");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, ...(visitorEmail ? { email: visitorEmail } : {}), ...(website ? { website } : {}) }),
        signal: controller.signal,
      });
      if (response.status === 429) {
        setError(RATE_LIMITED);
        setState("error");
        return;
      }
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        setError(result.error === "invalid_email" ? EMAIL_ERROR : result.error === "invalid_message" ? MESSAGE_ERROR : result.error === "unavailable"
          ? (process.env.NODE_ENV === "development"
            ? "Note delivery is unavailable in this development environment."
            : "Note delivery is currently unavailable. Please try again later.")
          : "Could not send your note. Please try again.");
        setState("error");
        return;
      }
      setState("success");
      setMessage("");
      setEmail("");
    } catch {
      setError("Could not send your note. Please try again.");
      setState("error");
    } finally {
      window.clearTimeout(timeout);
      pending.current = null;
    }
  }

  return <div>
    <p className={styles.intro}>A private note: feedback on my work, a paper I should read, or anything you’d like me to know.</p>
        <form onSubmit={submit} noValidate aria-busy={state === "submitting"}>
          <label htmlFor="note-message" className="sr-only">Your note</label>
          <textarea ref={textarea} id="note-message" name="message" className={styles.textarea}
            rows={6} maxLength={NOTE_LIMIT} required value={message}
            readOnly={state === "submitting" || state === "success"}
            aria-describedby="note-count note-feedback" aria-invalid={state === "error" && (!message.trim() || message.length > NOTE_LIMIT)}
            placeholder="e.g. a suggestion on State Atlas, a paper on robot-learning data, or just hello"
            onChange={(event) => {
              setMessage(event.target.value);
              if (state === "error") { setState("idle"); setError(""); }
            }} />
          <p id="note-count" className={styles.noteCount}>{message.length} / {NOTE_LIMIT}</p>
          <label htmlFor="note-email" className={styles.emailLabel}>EMAIL (OPTIONAL)</label>
          <input ref={emailInput} id="note-email" name="email" type="email" autoComplete="email"
            className={styles.email} placeholder="you@example.com" value={email}
            readOnly={state === "submitting" || state === "success"}
            aria-describedby="note-email-helper note-feedback" aria-invalid={state === "error" && error === EMAIL_ERROR}
            onChange={(event) => {
              setEmail(event.target.value);
              if (state === "error") { setState("idle"); setError(""); }
            }} />
          {/* Hidden from people and screen readers; bots that fill every field fill this one too. */}
          <div className={styles.honeypot} aria-hidden="true">
            <label htmlFor="note-website">Website</label>
            <input id="note-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website}
              onChange={(event) => setWebsite(event.target.value)} />
          </div>
          <p id="note-email-helper" className={styles.helper}>Add it if you’d like a reply. Leave it blank to stay anonymous.</p>
          <p id="note-feedback" className={styles.feedback} role="status" aria-live="polite" aria-atomic="true">
            {state === "success" ? NOTE_SENT : state === "submitting" ? "Sending…" : error}
          </p>
          <button type="submit" className={styles.submit} disabled={state === "submitting" || state === "success"}>Send note</button>
          <p className={styles.notePrivate}>Private · only I read it · For longer conversations: <a href={`mailto:${nowEmail}`}>{nowEmail}</a></p>
        </form>
  </div>;
}
