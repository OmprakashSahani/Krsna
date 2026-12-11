"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { MoonGlobe } from "./MoonGlobe";
import styles from "./philosophy.module.css";

// Personal philosophy. The inner ring is one full training step, in order; the outer orbit pairs each R of the
// 4R review with the optimisation idea that means the same thing. Every equation is a standard textbook form, and
// each symbol means the same thing everywhere on the page (see the key).
const STEPS: { n: string; name: string; eq: ReactNode; place: string }[] = [
  { n: "1", name: "Forward", eq: <><i>ŷ</i> = <i>f</i><sub><i>θ</i></sub>(<i>x</i>)</>, place: "ne" },
  { n: "2", name: "Loss", eq: <><i>L</i>(<i>θ</i>) = ½ ‖<i>ŷ</i> − <i>y</i>‖<sup>2</sup></>, place: "se" },
  { n: "3", name: "Gradient", eq: <><i>g</i><sub><i>t</i></sub> = ∇<sub><i>θ</i></sub> <i>L</i>(<i>θ</i><sub><i>t</i></sub>)</>, place: "sw" },
  { n: "4", name: "Update", eq: <><i>θ</i><sub><i>t</i>+1</sub> = <i>θ</i><sub><i>t</i></sub> − <i>η g</i><sub><i>t</i></sub></>, place: "nw" },
];

const REVIEWS: { name: string; meaning: string; idea: string; eq: ReactNode; place: string }[] = [
  { name: "Repeat", meaning: "what worked well", idea: "keep moving the same way", place: "top",
    eq: <><i>v</i><sub><i>t</i>+1</sub> = <i>β v</i><sub><i>t</i></sub> + <i>g</i><sub><i>t</i></sub></> },
  { name: "Refine", meaning: "what was average", idea: "smaller steps over time", place: "left",
    eq: <><i>η</i><sub><i>t</i></sub> = <i>η</i><sub>min</sub> + ½ (<i>η</i><sub>max</sub> − <i>η</i><sub>min</sub>)<br />× (1 + cos(<i>πt</i> / <i>T</i>))</> },
  { name: "Reject", meaning: "what no longer serves", idea: "weight decay", place: "right",
    eq: <><i>θ</i> ← (1 − <i>ηλ</i>) <i>θ</i> − <i>η g</i><sub><i>t</i></sub></> },
  { name: "Rectify", meaning: "what went wrong", idea: "the error drives the gradient", place: "bottom",
    eq: <>∂<i>L</i>/∂<i>θ</i> = (<i>ŷ</i> − <i>y</i>) · ∂<i>f</i><sub><i>θ</i></sub>(<i>x</i>)/∂<i>θ</i></> },
];

const KEY = [["θ", "parameters"], ["x, y", "input, target"], ["ŷ", "prediction"], ["L", "loss"], ["g", "gradient"], ["η", "learning rate"], ["β", "momentum"], ["λ", "weight decay"], ["t, T", "step, total steps"]];

// The symbols. While this page is open they sit in the left column, in place of its Moon (the page has its own).
export function PhilosophyKey({ className, shown }: { className: string; shown: boolean }) {
  return <dl className={`${styles.keyList} ${className}`} aria-label="Symbols in Personal philosophy" aria-hidden={!shown}>
    {KEY.map(([symbol, meaning]) => <div key={symbol}><dt>{symbol}</dt><dd>{meaning}</dd></div>)}
  </dl>;
}

// It is built with the page and only revealed when opened, so its Moon is already turning (in step with the
// column's) instead of loading, and blinking, the first time it opens.
export function PhilosophyView({ shown, paused, onPlay }: { shown: boolean; paused: boolean; onPlay: (opener: HTMLElement) => void }) {
  const view = useRef<HTMLElement>(null);
  // Its Moon is exactly the size of the column's Moon (which never grows past what fits between the steps here).
  useLayoutEffect(() => {
    const element = view.current, twin = document.getElementById("hub-moon");
    if (!element || !twin) return;
    // Its laid-out width: unlike its box on screen, the same whether or not the page is scaled to fit (screen-fit.ts).
    const match = () => { const size = parseFloat(getComputedStyle(twin).width) || 0; if (size) element.style.setProperty("--moon-size", `${size}px`); else element.style.removeProperty("--moon-size"); };
    match();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(match);
    observer?.observe(twin);
    return () => observer?.disconnect();
  }, []);
  return <section ref={view} className={styles.view} data-paused={paused} data-shown={shown} aria-hidden={!shown} inert={!shown} aria-labelledby="philosophy-title">
    <header className={styles.key}>
      <h2 id="philosophy-title">09 / Personal philosophy</h2>
    </header>

    <div className={styles.stage}>
      <div className={styles.orbit}>
      <div className={styles.halo} aria-hidden="true" />
      <svg className={styles.rings} viewBox="0 0 100 100" aria-hidden="true">
        <g className={styles.outer}>
          <circle cx="50" cy="50" r="49.6" className={styles.outerRing} />
          {[45, 135, 225, 315].map(angle => <path key={angle} d="M -1.3 -1.5 L 0.4 0 L -1.3 1.5" className={styles.chevron}
            transform={`translate(${50 + 49.6 * Math.cos((angle - 90) * Math.PI / 180)} ${50 + 49.6 * Math.sin((angle - 90) * Math.PI / 180)}) rotate(${angle})`} />)}
        </g>
        <g className={styles.inner}>
          <circle cx="50" cy="50" r="30" className={styles.innerRing} />
          {[0, 90, 180, 270].map(angle => <path key={angle} d="M -1.1 -1.3 L 0.3 0 L -1.1 1.3" className={styles.chevron}
            transform={`translate(${50 + 30 * Math.cos((angle - 90) * Math.PI / 180)} ${50 + 30 * Math.sin((angle - 90) * Math.PI / 180)}) rotate(${angle})`} />)}
        </g>
      </svg>
      <p className={styles.learn} aria-hidden="true">Learn · Update</p>
      <p className={styles.iterate} aria-hidden="true">↺ Iterate</p>
      <ol className={styles.steps} aria-label="One training step">
        {STEPS.map(step => <li key={step.n} className={styles.step} data-place={step.place}>
          <span className={styles.stepName}>{step.n} · {step.name}</span>
          <span className={styles.math}>{step.eq}</span>
        </li>)}
      </ol>
      <button type="button" className={styles.moon} aria-label="Play Omprakash’s introduction video" aria-haspopup="dialog" aria-controls="introduction-dialog"
        onClick={event => onPlay(event.currentTarget)}>
        <MoonGlobe paused={paused} />
      </button>
      </div>
      <ul className={styles.reviews} aria-label="The 4R review">
        {REVIEWS.map(review => <li key={review.name} className={styles.review} data-place={review.place}>
          <b>{review.name}</b>
          <span className={styles.meaning}>{review.meaning} · {review.idea}</span>
          <span className={`${styles.math} ${styles.reviewMath}`}>{review.eq}</span>
        </li>)}
      </ul>
    </div>
  </section>;
}
