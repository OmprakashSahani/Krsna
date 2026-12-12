"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PanelDefinition } from "./sections";
import styles from "./portfolio.module.css";

type Heading = { element: Element; text: string };

// The long read showing in the panel: About, a case study or a post (hidden ones don't count).
function visibleRead(panel: HTMLElement | null) {
  return [...panel?.querySelectorAll("[data-narration-root]") ?? []].find(root => !root.closest("[hidden]")) ?? null;
}

export function SidePanel({ section, open, long = false, readKey, related, onClose, children }: {
  section: PanelDefinition;
  open: boolean;
  // A long read is showing (About, a case study, a post): it gets the progress line and, in a card, a contents list.
  long?: boolean;
  // Which long read is showing, so its contents list is rebuilt when it changes.
  readKey?: string;
  // A post's related links, shown under its contents when they sit in a column beside the text.
  related?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [current, setCurrent] = useState(0);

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
    const root = long ? visibleRead(panel.current) : null;
    // Not a case study's facts column (an <aside> of its own inside the panel's).
    const found = root ? [...root.querySelectorAll("[data-contents]")].filter(element => element.closest("aside") === panel.current)
      .map(element => ({ element, text: (element.textContent ?? "").trim() })) : [];
    setHeadings(found);
  }, [long, readKey]);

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

  // data-card: a card in the centre (desktop), whether open or closing; otherwise a panel beside the Moon.
  return <aside ref={panel} id={`portfolio-panel-${section.side}`} className={styles.panel} data-side={section.side} data-open={open} data-card={section.card} data-long={long} data-read={readKey?.startsWith("post:") ? "post" : undefined} aria-labelledby={`panel-title-${section.side}`} aria-hidden={!open} inert={!open}>
    <div className={styles.panelTop}>
      <h2 id={`panel-title-${section.side}`} ref={heading} tabIndex={-1}>{section.index && <><span>{section.index} /</span>{" "}</>}{section.label}</h2>
      <button type="button" onClick={onClose} aria-label={`Close ${section.label.toLowerCase()}`}><span aria-hidden="true">×</span></button>
      {long && <span className={styles.readProgress} aria-hidden="true" />}
    </div>
    <div className={styles.panelBody}>
      {long && section.card && headings.length > 1 && <nav className={styles.contents} aria-label="Contents">
        <p>On this page</p>
        <ol>{headings.map((item, index) => <li key={index}>
          <button type="button" aria-current={index === current ? "location" : undefined} onClick={() => jump(item.element)}>{item.text}</button>
        </li>)}</ol>
        {related && <div className={styles.contentsRelated}><p>Related</p>{related}</div>}
      </nav>}
      <div className={styles.panelContent}>{children}</div>
    </div>
  </aside>;
}
