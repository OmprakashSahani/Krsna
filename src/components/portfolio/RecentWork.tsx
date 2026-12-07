"use client";

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { projectHref } from "@/data/project-details";
import { projects } from "@/data/projects";
import { sectionHref } from "./navigation-state";
import { SIDE_BY_SIDE_MEDIA } from "./layout-media";
import styles from "./portfolio.module.css";

// What Omprakash is building now. Each line restates the project's description.
const items = [
  { title: "LeRobot State Atlas", line: "Maps where robot demonstrations reach." },
  { title: "SearchEval Lab", line: "Catches ranking and latency regressions." },
].map(item => ({ ...item, ...projects.find(project => project.title === item.title)! }));

// On each visit, each project's card shows once, in turn (after the profile card, on a first visit); after that, only on hover or focus.
export const TOUR_START_MS = 1500;
export const TOUR_STEP_MS = 4000;
// Wide screens with a mouse, for visitors who haven't asked for reduced motion.
const TOUR_MEDIA = SIDE_BY_SIDE_MEDIA.split(", ").map(query => `${query} and (hover: hover) and (prefers-reduced-motion: no-preference)`).join(", ");

export function RecentWork({ ready = true, paused, panelOpen, onProject, onWork }: {
  /** The tour waits for this: on a first visit, until the profile card has closed. */
  ready?: boolean;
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
    if (!ready || !window.matchMedia?.(TOUR_MEDIA).matches) return;
    let step = -1, timer: ReturnType<typeof setTimeout> | undefined;
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    const finish = () => {
      clearTimeout(timer);
      events.forEach(type => window.removeEventListener(type, finish, true));
      stopTour.current = () => {};
      setTour(null);
    };
    const next = () => {
      step += 1;
      if (step >= items.length) { finish(); return; }
      setTour(step);
      timer = setTimeout(next, TOUR_STEP_MS);
    };
    // Any click, key, scroll or touch ends the tour for this visit.
    events.forEach(type => window.addEventListener(type, finish, { capture: true, passive: true }));
    stopTour.current = finish;
    timer = setTimeout(next, TOUR_START_MS);
    return () => {
      clearTimeout(timer);
      events.forEach(type => window.removeEventListener(type, finish, true));
      stopTour.current = () => {};
    };
  }, [ready]);

  // Pause motion, or opening a section, also ends it.
  useEffect(() => { if (paused || panelOpen) stopTour.current(); }, [paused, panelOpen]);

  useEffect(() => {
    if (hovered === null) return;
    // The card can be dismissed without moving the pointer or focus.
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setHovered(null); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [hovered]);

  // The card sits beside its project, but slides up or down so it never covers an orbit label (07 Demos, 08 Leave a note).
  useLayoutEffect(() => {
    if (shown === null) return;
    const card = document.getElementById(`recent-card-${shown}`);
    if (card) fitBetweenLabels(card);
  }, [shown]);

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

const LABEL_GAP = 10;

function visibleBox(label: Element) {
  const boxes = [...label.children].map(part => part.getBoundingClientRect()).filter(r => r.height);
  if (!boxes.length) return label.getBoundingClientRect();
  return { top: Math.min(...boxes.map(r => r.top)), bottom: Math.max(...boxes.map(r => r.bottom)),
    left: Math.min(...boxes.map(r => r.left)), right: Math.max(...boxes.map(r => r.right)), height: 1 };
}

function fitBetweenLabels(card: HTMLElement) {
  // Computed from the card's own size and its project line, not its live box, which may still be animating.
  const anchor = card.offsetParent?.getBoundingClientRect();
  const height = card.offsetHeight, width = card.offsetWidth;
  if (!anchor || !height) return;
  const left = anchor.left + card.offsetLeft, right = left + width;
  const middle = anchor.top + card.offsetTop;
  // Labels in the card's column, top to bottom, by their visible text (their buttons are taller, for touch).
  const labels = [...document.querySelectorAll("[data-section]")].map(visibleBox)
    .filter(r => r.height && r.right > left - LABEL_GAP && r.left < right + LABEL_GAP)
    .sort((a, b) => a.top - b.top);
  const edges = [LABEL_GAP, ...labels.flatMap(r => [r.top - LABEL_GAP, r.bottom + LABEL_GAP]), window.innerHeight - LABEL_GAP];
  let best: { top: number; distance: number } | null = null;
  for (let i = 0; i < edges.length; i += 2) {
    const [gapTop, gapBottom] = [edges[i], edges[i + 1]];
    if (gapBottom - gapTop < height) continue;
    // As close to centred on the project as the gap allows.
    const top = Math.min(Math.max(middle - height / 2, gapTop), gapBottom - height);
    const distance = Math.abs(top + height / 2 - middle);
    if (!best || distance < best.distance) best = { top, distance };
  }
  card.style.setProperty("--card-shift", `${best ? Math.round(best.top - (middle - height / 2)) : 0}px`);
}
