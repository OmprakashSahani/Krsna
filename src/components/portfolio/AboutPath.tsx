"use client";

import { useEffect, useRef } from "react";
import { aboutPath } from "@/data/about";
import styles from "./panels.module.css";

// The path so far. Each time About opens, the line draws down and the steps appear in turn as it comes
// into view; without JavaScript, or with reduced motion, it is simply there.
export function AboutPath({ active }: { active: boolean }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (!element || !active || typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    element.dataset.reveal = "waiting";
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      element.dataset.reveal = "shown";
      observer.disconnect();
    }, { threshold: .3 });
    // A frame first, so the waiting state is painted before it is revealed.
    const frame = requestAnimationFrame(() => observer.observe(element));
    return () => { cancelAnimationFrame(frame); observer.disconnect(); delete element.dataset.reveal; };
  }, [active]);

  return <ol ref={list} className={styles.path} aria-label="Path so far">
    {aboutPath.map((step, index) => <li key={step.what} style={{ "--i": index } as React.CSSProperties} data-focus={step.focus || undefined}>
      <span className={styles.pathWhen}>{step.when}</span>
      <span className={styles.pathWhat}>{step.what}</span>
      <span className={styles.pathWhere}>{step.where}</span>
    </li>)}
  </ol>;
}
