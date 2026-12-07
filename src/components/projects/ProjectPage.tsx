import type { ReactNode } from "react";
import type { NarrationId } from "@/data/narration";
import { ListenBar } from "@/components/narration/ListenBar";
import styles from "./project-page.module.css";

export function ProjectIntro({
  headingId,
  eyebrow,
  title,
  subtitle,
  narration,
  children,
}: {
  headingId: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  narration?: NarrationId;
  children: ReactNode;
}) {
  return (
    <div className={styles.intro}>
      <p className={styles.eyebrow} data-narration-skip>{eyebrow}</p>
      <h3 id={headingId}>{title}</h3>
      <p className={styles.subtitle}>{subtitle}</p>
      {narration && <ListenBar id={narration} title={`${title} case study`} />}
      {children}
    </div>
  );
}

type ProjectSectionProps = {
  headingId: string;
  title: string;
  children: ReactNode;
  className?: string;
};

export function ProjectStorySection({ headingId, title, children, className }: ProjectSectionProps) {
  return (
    <section className={[styles.storySection, className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h4 id={headingId} className={styles.sectionHeading} data-contents>{title}</h4>
      {children}
    </section>
  );
}

export function ProjectRailSection({ headingId, title, children, className }: ProjectSectionProps) {
  return (
    <section className={[styles.railSection, className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h4 id={headingId} className={styles.sectionHeading}>{title}</h4>
      {children}
    </section>
  );
}

export function ProjectExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className={styles.externalLink} href={href} target="_blank" rel="noopener noreferrer">
      <span>{children}</span><span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function ProjectTrace() {
  return (
    <div className={styles.horizontalTrace} aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => <span key={index} />)}
    </div>
  );
}

// The case study in five lines, for a reader with a minute: every line restates the case study below.
export function ProjectGlance({ rows, links }: { rows: [label: string, text: ReactNode][]; links: ReactNode }) {
  return (
    <section className={styles.glance} aria-label="At a glance" data-narration-skip>
      <p className={styles.glanceTitle}>At a glance</p>
      <dl>
        {rows.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
        <div><dt>Links</dt><dd className={styles.glanceLinks}>{links}</dd></div>
      </dl>
    </section>
  );
}
