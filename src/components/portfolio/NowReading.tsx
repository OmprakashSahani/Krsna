"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { nowPaper } from "@/data/now";
import styles from "./portfolio.module.css";

// Below 16px the entry would crowd "Select the moon".
const ROOM = 16;

// The paper from Now, under Recent work on side-by-side screens. Tall screens leave room between the column and the
// intro cue: it shows with its authors where they fit, as the title alone where only that fits, and not at all on
// short laptops and stacked screens.
export function NowReading() {
  const block = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [fits, setFits] = useState<"whole" | "title" | "none">("none");

  useLayoutEffect(() => {
    const element = block.current, authors = line.current;
    const legend = document.getElementById("hub-legend");
    if (!element || !authors || !legend) return;
    const measure = () => {
      // Hidden parts keep their space, so the sizes are known before anything shows; display: none (stacked screens) gives 0.
      const own = element.getBoundingClientRect(), below = legend.getBoundingClientRect();
      if (!own.height || !below.height) setFits("none");
      else if (own.bottom + ROOM <= below.top) setFits("whole");
      else if (authors.getBoundingClientRect().top + ROOM <= below.top) setFits("title");
      else setFits("none");
    };
    measure();
    // Where ResizeObserver is missing (older browsers, the test environment), window resizes still re-measure.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    [element, legend, document.documentElement].forEach(target => observer?.observe(target));
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  return <div ref={block} className={styles.nowReading} data-fits={fits}>
    <p className={styles.recentLabel} id="now-reading-label">Now reading</p>
    <a href={nowPaper.href} target="_blank" rel="noopener noreferrer" aria-describedby="now-reading-label">
      {nowPaper.title} <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
    </a>
    <span ref={line} className={styles.recentLine}>{nowPaper.surnames} · {nowPaper.venue}</span>
  </div>;
}
