"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { projectHref } from "@/data/project-details";
import { projects } from "@/data/projects";
import { sectionHref } from "./navigation-state";
import styles from "./portfolio.module.css";

// What Omprakash is building now, then the most recent finished work. Each line restates its
// case study; EvidencePatch's result is on 12 synthetic cases.
const items = [
  { title: "LeRobot State Atlas", line: "Maps where robot demonstrations reach." },
  { title: "SearchEval Lab", line: "Catches ranking and latency regressions." },
  { title: "SplatLab", line: "Inspects and diagnoses Gaussian Splats." },
  { title: "EvidencePatch", line: "Governed AI code changes: 12/12 synthetic cases verified." },
].map(item => ({ ...item, ...projects.find(project => project.title === item.title)! }));

// On a first visit each project's card shows once, in turn; after that, only on hover or focus.
export const TOUR_KEY = "recent-work-tour-seen";
export const TOUR_START_MS = 1500;
export const TOUR_STEP_MS = 4000;
// Wide screens with a mouse, for visitors who haven't asked for reduced motion.
const TOUR_MEDIA = "(min-width: 1001px) and (hover: hover) and (prefers-reduced-motion: no-preference)";

export function RecentWork({ paused, panelOpen, onProject, onWork }: {
  paused: boolean;
  panelOpen: boolean;
  onProject: (slug: NonNullable<typeof items[number]["slug"]>) => void;
  onWork: () => void;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [tour, setTour] = useState<number | null>(null);
  const stopTour = useRef<() => void>(() => {});
  const shown = hovered ?? tour;

  useEffect(() => {
    let seen = true;
    try { seen = window.localStorage.getItem(TOUR_KEY) === "1"; } catch { /* storage blocked: skip the tour */ }
    if (seen || !window.matchMedia?.(TOUR_MEDIA).matches) return;
    let step = -1, timer: ReturnType<typeof setTimeout> | undefined;
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const finish = () => {
      clearTimeout(timer);
      events.forEach(type => window.removeEventListener(type, finish, true));
      stopTour.current = () => {};
      setTour(null);
      try { window.localStorage.setItem(TOUR_KEY, "1"); } catch { /* nothing to remember it in */ }
    };
    const next = () => {
      step += 1;
      if (step >= items.length) { finish(); return; }
      setTour(step);
      timer = setTimeout(next, TOUR_STEP_MS);
    };
    // Any click, key, scroll or touch ends the tour for good.
    events.forEach(type => window.addEventListener(type, finish, { capture: true, passive: true }));
    stopTour.current = finish;
    timer = setTimeout(next, TOUR_START_MS);
    return () => {
      clearTimeout(timer);
      events.forEach(type => window.removeEventListener(type, finish, true));
      stopTour.current = () => {};
    };
  }, []);

  // Pause motion, or opening a section, also ends it.
  useEffect(() => { if (paused || panelOpen) stopTour.current(); }, [paused, panelOpen]);

  useEffect(() => {
    if (hovered === null) return;
    // The card can be dismissed without moving the pointer or focus.
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setHovered(null); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [hovered]);

  function show(index: number) {
    stopTour.current();
    setHovered(index);
  }
  const hide = (index: number) => setHovered(current => current === index ? null : current);

  function open(event: MouseEvent, slug: typeof items[number]["slug"]) {
    // Modified clicks keep normal link behaviour (new tab, copy link).
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (slug) onProject(slug); else onWork();
  }

  return <div className={styles.identityRecent}>
    <p className={styles.recentLabel} id="recent-work-label">Recent work</p>
    <ul aria-labelledby="recent-work-label">
      {items.map((item, index) => <li key={item.title} onMouseEnter={() => show(index)} onMouseLeave={() => hide(index)}>
        <a href={item.slug ? projectHref(item.slug) : sectionHref("work")} aria-describedby={`recent-card-${index}`}
          onFocus={() => show(index)} onBlur={() => hide(index)} onClick={event => open(event, item.slug)}>{item.title}</a>
        <span className={styles.recentLine}>{item.line}</span>
        <span id={`recent-card-${index}`} className={styles.recentCard} role="tooltip" data-visible={shown === index}>
          <span className={styles.recentCardArea}>{item.area}</span>
          {item.description}
        </span>
      </li>)}
    </ul>
  </div>;
}
