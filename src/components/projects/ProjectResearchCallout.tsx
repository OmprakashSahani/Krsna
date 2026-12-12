"use client";

import { postHref } from "@/data/writing";
import { sectionHref } from "@/components/portfolio/navigation-state";
import styles from "./project-page.module.css";

function follow(event: React.MouseEvent, go?: () => void) {
  if (!go || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  go();
}

// The one purple box on a case study: the project behind the paper, like the purple cards on Now and Research.
export function ProjectResearchCallout({ onNavigate }: { onNavigate?: (href: string) => void }) {
  const links: [string, string][] = [
    ["Read the post", postHref("starting-my-first-paper")],
    ["Research question", sectionHref("research")],
  ];
  return <aside className={styles.researchCallout} aria-label="Research">
    <p><span className={styles.researchCalloutLabel}>Research · </span>This project is the measuring tool for my first paper: does demonstration coverage predict policy success?</p>
    <p className={styles.researchCalloutLinks} data-narration-skip>
      {links.map(([label, href]) => <a key={href} href={href} onClick={event => follow(event, onNavigate && (() => onNavigate(href)))}>{label} →</a>)}
    </p>
  </aside>;
}
