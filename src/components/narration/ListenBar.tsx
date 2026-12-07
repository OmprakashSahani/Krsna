"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { recording, type NarrationId } from "@/data/narration";
import { narrationBlocks, type NarrationBlock } from "./narration-text";
import styles from "./listen.module.css";

const RATES = [1, 1.25, 1.5, 2];
const PLAY_EVENT = "narration:play";

function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// Is the element inside the visible part of its scrolling panel (or the window)?
function inView(element: Element) {
  const box = element.getBoundingClientRect();
  const frame = element.closest("aside")?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight };
  return box.bottom > frame.top + 60 && box.top < frame.bottom - 40;
}

// "Listen": plays the generated reading of a long page and highlights the paragraph being read.
// Nothing renders until tools/narration has made a recording for this page.
export function ListenBar({ id, title }: { id: NarrationId; title: string }) {
  const item = recording(id);
  const bar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const blocks = useRef<NarrationBlock[] | null>(null);
  const current = useRef(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [rate, setRate] = useState(1);

  const mark = useCallback((index: number) => {
    const list = blocks.current ?? [];
    if (index === current.current) return;
    const previous = list[current.current]?.element;
    const next = list[index]?.element;
    previous?.removeAttribute("data-narrating");
    current.current = index;
    if (!next) return;
    next.setAttribute("data-narrating", "");
    // Follow the voice only while the reader is following it: the paragraph before was on screen.
    if ((!previous || inView(previous)) && !inView(next)) {
      const smooth = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      next.scrollIntoView?.({ block: "center", behavior: smooth ? "smooth" : "instant" });
    }
  }, []);

  const follow = useCallback((seconds: number) => {
    if (!item) return;
    if (!blocks.current) {
      const root = bar.current?.closest("[data-narration-root]");
      const list = root ? narrationBlocks(root) : [];
      // If the page text changed since the recording, play without the highlight.
      blocks.current = list.length === item.starts.length ? list : [];
    }
    let index = -1;
    for (let i = 0; i < item.starts.length && item.starts[i] <= seconds + .05; i++) index = i;
    mark(index);
  }, [item, mark]);

  useEffect(() => {
    const element = audio.current;
    const other = (event: Event) => { if ((event as CustomEvent).detail !== id) element?.pause(); };
    window.addEventListener(PLAY_EVENT, other);
    return () => {
      window.removeEventListener(PLAY_EVENT, other);
      element?.pause();
      blocks.current?.[current.current]?.element.removeAttribute("data-narrating");
    };
  }, [id]);

  if (!item) return null;
  const { duration } = item;

  function toggle() {
    const element = audio.current;
    if (!element) return;
    if (!element.paused) { element.pause(); return; }
    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: id }));
    element.defaultPlaybackRate = rate;
    element.playbackRate = rate;
    if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
      navigator.mediaSession.metadata = new MediaMetadata({ title, artist: "Omprakash Sahani", album: "Read aloud by an AI voice" });
    }
    void element.play().catch(() => setPlaying(false));
  }

  function changeRate() {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(next);
    if (audio.current) { audio.current.defaultPlaybackRate = next; audio.current.playbackRate = next; }
  }

  function seek(seconds: number) {
    if (audio.current) audio.current.currentTime = seconds;
    setTime(seconds);
    follow(seconds);
  }

  const started = playing || time > 0;
  return <div ref={bar} className={styles.listen} data-narration-skip data-playing={playing}>
    <button type="button" className={styles.play} onClick={toggle} aria-label={playing ? `Pause ${title}` : `Listen to ${title}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true">{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 2.8v10.4L13.2 8z" />}</svg>
    </button>
    <div className={styles.body}>
      <div className={styles.label}>
        <span>{started ? <>{clock(time)} <span className={styles.total}>/ {clock(duration)}</span></> : `Listen · ${Math.max(1, Math.round(duration / 60))} min`}</span>
        <span className={styles.voice} title="Read aloud by a generated voice (Kokoro), not my own recording.">AI voice</span>
      </div>
      <input type="range" className={styles.seek} min={0} max={Math.ceil(duration)} step={1} value={Math.round(time)}
        aria-label={`Position in ${title}`} aria-valuetext={`${clock(time)} of ${clock(duration)}`}
        style={{ "--progress": `${Math.min(100, time / duration * 100)}%` } as CSSProperties}
        onChange={event => seek(Number(event.target.value))} />
    </div>
    <button type="button" className={styles.rate} onClick={changeRate} aria-label={`Playback speed ${rate}×, change`}>{rate}×</button>
    <audio ref={audio} src={item.src} preload="none"
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onEnded={() => { setPlaying(false); mark(-1); setTime(0); }}
      onTimeUpdate={event => {
        const element = event.currentTarget;
        // A closed or hidden panel stops its reading.
        if (bar.current?.checkVisibility && !bar.current.checkVisibility({ visibilityProperty: true })) element.pause();
        setTime(element.currentTime);
        follow(element.currentTime);
      }} />
  </div>;
}
