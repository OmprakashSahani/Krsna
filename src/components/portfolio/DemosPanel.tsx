"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { demos } from "@/data/demos";
import { stackedSizes } from "./layout-media";
import styles from "./panels.module.css";

// Demos: the work to watch or try, two to a row. Videos mount once the card has been opened.
export function DemosPanel({ active, showPreview, onNavigate }: { active: boolean; showPreview: boolean; onNavigate: (href: string) => void }) {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) grid.current?.querySelectorAll("video").forEach(video => { if (!video.paused) video.pause(); });
  }, [active]);

  return <>
    <p className={styles.intro}>The work, to watch or to try.</p>
    <div ref={grid} className={styles.cardGrid} data-columns="2">
      {demos.map(demo => {
        const live = demo.links.find(link => link.label === "Live demo");
        return <article key={demo.title} className={styles.project}>
          {showPreview && demo.video && <video className={styles.video} src={demo.video.src} poster={demo.video.poster} aria-label={demo.video.label} controls playsInline preload="none">
            {demo.video.captions && <track kind="captions" src={demo.video.captions} srcLang="en" label="English" />}
          </video>}
          {/* The picture is a mouse shortcut to the live demo; the "Live demo" link below is the one to announce. */}
          {showPreview && demo.image && live && <a href={live.href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
            <Image className={styles.video} src={demo.image.src} alt={demo.image.alt} width={demo.image.width} height={demo.image.height} sizes={stackedSizes("100vw", "560px")} />
          </a>}
          <p className={styles.annotation}>{demo.area}</p>
          <h3>{demo.title}</h3>
          <p>{demo.text}</p>
          {demo.links.length > 0 && <div className={styles.projectLinks}>{demo.links.map(link => link.external
            ? <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${demo.title} — ${link.label} (opens in a new tab)`}>{link.label} ↗</a>
            : <a key={link.label} href={link.href} aria-label={`${demo.title} — ${link.label}`} onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onNavigate(link.href);
            }}>{link.label} →</a>)}</div>}
        </article>;
      })}
    </div>
  </>;
}
