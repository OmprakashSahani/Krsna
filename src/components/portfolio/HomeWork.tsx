"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { projectHref, type ProjectSlug } from "@/data/project-details";
import { projects } from "@/data/projects";
import { nowPaper } from "@/data/now";
import { sectionHref } from "./navigation-state";
import { SIDE_BY_SIDE_MEDIA } from "./layout-media";
import styles from "./portfolio.module.css";

const atlas = projects.find(item => item.title === "LeRobot State Atlas")!;
const thermal = projects.find(item => item.title === "ThermalShift AI")!;
const ATLAS_DEMO = "https://lerobot-state-atlas.vercel.app";

// The home page's main column. The featured project (the one accented block), the second project, a link to
// all five, and one line on what's happening now. The area below is left empty on purpose.
export function HomeWork({ onProject, onWork }: { onProject: (slug: ProjectSlug) => void; onWork: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  // The still shows until the video starts; the video element exists only from then on.
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);

  // The video waits until the page has loaded, and plays only on wide screens with motion allowed; otherwise the still shows.
  useEffect(() => {
    if (atlas.preview?.type !== "video") return;
    const allowed = window.matchMedia?.(SIDE_BY_SIDE_MEDIA).matches && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!allowed) return;
    const start = () => setStarted(true);
    if (document.readyState === "complete") { const timer = setTimeout(start, 600); return () => clearTimeout(timer); }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  // Once it exists, it starts one second in (its first second is dark).
  useEffect(() => {
    const element = video.current;
    if (!started || !element || atlas.preview?.type !== "video") return;
    element.src = `${atlas.preview.src}#t=1`;
    element.play().then(() => setPlaying(true)).catch(() => {});
  }, [started]);

  function toggle() {
    if (!started) { setStarted(true); return; }
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().then(() => setPlaying(true)).catch(() => {}); else { element.pause(); setPlaying(false); }
  }

  function follow(event: MouseEvent, action: () => void) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    action();
  }

  return <div className={styles.homeWork}>
    <section className={styles.featured} aria-labelledby="featured-title">
      <div className={styles.featuredMedia}>
        {started
          ? <video ref={video} muted loop playsInline preload="none" poster={atlas.preview?.type === "video" ? atlas.preview.poster : undefined}
            aria-label="LeRobot State Atlas: the Gaussian Splat view of the real workspace" />
          : atlas.preview?.type === "video" && <Image src={atlas.preview.poster} alt="LeRobot State Atlas: the workspace coverage view" width={1280} height={800} sizes="(max-width: 1000px) 100vw, (min-width: 1600px) 45vw, 560px" priority />}
        <button type="button" className={styles.mediaToggle} onClick={toggle} aria-label={playing ? "Pause the video" : "Play the video"}>{playing ? "Ⅱ Pause" : "▶ Play"}</button>
      </div>
      <div className={styles.featuredText}>
        <p className={styles.featuredLabel}>Featured project</p>
        <h2 id="featured-title">{atlas.title}</h2>
        <p className={styles.featuredLine}>Coverage maps for robot-learning datasets: where demonstrations reach, and where they don’t.</p>
        <ul className={styles.featuredResults}>
          <li><b>47,455</b> frames in the validated pilot</li>
          <li><b>12.4%</b> faster local export</li>
        </ul>
        <p className={styles.featuredLinks}>
          <a className={styles.featuredPrimary} href={projectHref(atlas.slug!)} onClick={event => follow(event, () => onProject(atlas.slug!))}>Case study →</a>
          <a href={ATLAS_DEMO} target="_blank" rel="noopener noreferrer">Live demo ↗<span className="sr-only"> (opens in a new tab)</span></a>
        </p>
      </div>
    </section>

    <section className={styles.second} aria-labelledby="second-title">
      <div>
        <h2 id="second-title">{thermal.title}</h2>
        <p>20.1% less modeled thermal exposure · 100% of deadlines met</p>
      </div>
      {thermal.liveDemo && <a href={thermal.liveDemo} target="_blank" rel="noopener noreferrer">Live demo ↗<span className="sr-only"> (opens in a new tab)</span></a>}
    </section>

    <a className={styles.allProjects} href={sectionHref("work")} onClick={event => follow(event, onWork)}>All 5 projects →</a>

    {/* One "Now" label for both lines. */}
    <div className={styles.nowStrip}>
      <span>Now</span>
      <p>
        Building LeRobot State Atlas<span className={styles.nowSep} aria-hidden="true">·</span>
        Writing a paper on robot-data coverage<span className={styles.nowSep} aria-hidden="true">·</span>
        reading <a href={nowPaper.href} target="_blank" rel="noopener noreferrer">LocoFormer<span className="sr-only"> (opens in a new tab)</span></a> ({nowPaper.venue})
      </p>
    </div>
  </div>;
}
