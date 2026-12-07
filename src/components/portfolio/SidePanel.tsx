"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PanelDefinition } from "./sections";
import styles from "./portfolio.module.css";

type Heading = { element: Element; text: string };

// The long read showing in the panel: About, a case study or a post (hidden ones don't count).
function visibleRead(panel: HTMLElement | null) {
  return [...panel?.querySelectorAll("[data-narration-root]") ?? []].find(root => !root.closest("[hidden]")) ?? null;
}

export function SidePanel({ section, open, reading = false, readKey, onToggleReading, onClose, children }: {
  section: PanelDefinition;
  open: boolean;
  // The wide, centred reading view (desktop only).
  reading?: boolean;
  // Which long read is showing, so its contents list is rebuilt when it changes.
  readKey?: string;
  // Present when the panel shows a long read: offers the reading view and the progress line.
  onToggleReading?: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [current, setCurrent] = useState(0);
  const long = Boolean(onToggleReading);

  useEffect(() => {
    if (!open) return;
    panel.current?.scrollTo?.({ top: 0, behavior: "instant" });
    const target = section.id === "note" ? panel.current?.querySelector<HTMLTextAreaElement>("textarea") :
      panel.current?.querySelector<HTMLButtonElement>("[data-panel-autofocus]") ?? heading.current;
    let frame: number | undefined;
    const focusWhenVisible = () => {
      if (!target) return;
      // Wait for the existing opening transition to make the target focusable.
      if (getComputedStyle(target).visibility === "hidden") {
        frame = requestAnimationFrame(focusWhenVisible);
      } else target.focus({ preventScroll: true });
    };
    focusWhenVisible();
    return () => { if (frame !== undefined) cancelAnimationFrame(frame); };
  }, [open, section.id]);

  useEffect(() => {
    if (!open) return;
    // Keep a mobile sheet above the software keyboard without locking the body.
    const viewport = window.visualViewport;
    const element = panel.current;
    const fit = () => {
      if (!viewport || !element) return;
      element.style.setProperty("--panel-height", `${viewport.height}px`);
      element.style.setProperty("--panel-top", `${viewport.offsetTop}px`);
    };
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      element?.style.removeProperty("--panel-height");
      element?.style.removeProperty("--panel-top");
    };
  }, [open]);

  // The contents list: the long read's headings marked data-contents.
  useEffect(() => {
    const root = reading ? visibleRead(panel.current) : null;
    // Not a case study's facts column (an <aside> of its own inside the panel's).
    const found = root ? [...root.querySelectorAll("[data-contents]")].filter(element => element.closest("aside") === panel.current)
      .map(element => ({ element, text: (element.textContent ?? "").trim() })) : [];
    setHeadings(found);
  }, [reading, readKey]);

  // Scrolling moves the progress line and the contents list's place.
  useEffect(() => {
    const element = panel.current;
    if (!open || !long || !element) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const range = element.scrollHeight - element.clientHeight;
      element.style.setProperty("--read-progress", String(range > 0 ? Math.min(1, element.scrollTop / range) : 0));
      if (!headings.length) return;
      const line = element.getBoundingClientRect().top + 120;
      let index = 0;
      headings.forEach((item, i) => { if (item.element.getBoundingClientRect().top <= line) index = i; });
      setCurrent(index);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    element.addEventListener("scroll", schedule, { passive: true });
    return () => {
      element.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
      element.style.removeProperty("--read-progress");
    };
  }, [open, long, headings, readKey]);

  function jump(element: Element) {
    const smooth = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "instant" });
  }

  return <aside ref={panel} id={`portfolio-panel-${section.side}`} className={styles.panel} data-side={section.side} data-open={open} data-reading={open && reading} aria-labelledby={`panel-title-${section.side}`} aria-hidden={!open} inert={!open}>
    <div className={styles.panelTop}>
      <h2 id={`panel-title-${section.side}`} ref={heading} tabIndex={-1}>{section.index && <><span>{section.index} /</span>{" "}</>}{section.label}</h2>
      {onToggleReading && <button type="button" className={styles.expand} onClick={onToggleReading} aria-pressed={reading} aria-label="Reading view" title={reading ? "Back to the side panel" : "Open wide for reading"}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d={reading ? "M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" : "M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"} /></svg>
        <span aria-hidden="true">{reading ? "Collapse" : "Expand"}</span>
      </button>}
      <button type="button" onClick={onClose} aria-label={`Close ${section.label.toLowerCase()}`}><span aria-hidden="true">×</span></button>
      {long && <span className={styles.readProgress} aria-hidden="true" />}
    </div>
    <div className={styles.panelBody}>
      {reading && headings.length > 1 && <nav className={styles.contents} aria-label="Contents">
        <p>Contents</p>
        <ol>{headings.map((item, index) => <li key={index}>
          <button type="button" aria-current={index === current ? "location" : undefined} onClick={() => jump(item.element)}>{item.text}</button>
        </li>)}</ol>
      </nav>}
      <div className={styles.panelContent}>{children}</div>
    </div>
  </aside>;
}
