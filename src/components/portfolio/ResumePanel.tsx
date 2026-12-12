import Image from "next/image";
import type { ReactNode } from "react";
import { resumePath } from "@/data/profile";
import { resumeEducation, resumeEmail, resumeExperience, resumeGitHub, resumeMore, resumePage, resumeProjects, resumeResearch, resumeRole, resumeSkills, resumeSummary, resumeWorkSetup, type ResumeLink } from "@/data/resume";
import { stackedSizes } from "./layout-media";
import styles from "./panels.module.css";

// **…** in the résumé text is set in bold.
function Rich({ text }: { text: string }) {
  return <>{text.split("**").map((part, index) => index % 2 ? <strong key={index}>{part}</strong> : part)}</>;
}

function Links({ links, name, onNavigate }: { links: ResumeLink[]; name: string; onNavigate: (href: string) => void }) {
  if (!links.length) return null;
  return <p className={styles.entryLinks}>{links.map(link => link.external
    ? <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${name} — ${link.label} (opens in a new tab)`}>{link.label} ↗</a>
    : <a key={link.href} href={link.href} aria-label={`${name} — ${link.label}`} onClick={event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onNavigate(link.href);
    }}>{link.label} →</a>)}</p>;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className={styles.resumeSection} aria-labelledby={`resume-${id}`}>
    <h4 id={`resume-${id}`}>{title}</h4>
    {children}
  </section>;
}

// The résumé card: the page as it looks on paper beside the résumé as text, with one Download button.
// On a phone the text comes first.
export function ResumePanel({ onNavigate }: { onNavigate: (href: string) => void }) {
  return <div className={styles.resumeLayout}>
    <a className={styles.resumePage} href={resumePath} target="_blank" rel="noopener noreferrer">
      <Image src={resumePage.src} alt="Omprakash Sahani’s résumé, page 1" width={resumePage.width} height={resumePage.height} sizes={stackedSizes("100vw", "540px")} />
      <span>Open the PDF ↗<span className="sr-only"> (opens in a new tab)</span></span>
    </a>
    <div className={styles.resume}>
    <h3 className={styles.title}>Omprakash Sahani</h3>
    <p className={styles.resumeRole}>{resumeRole}</p>
    <p className={styles.annotation}>{resumeWorkSetup}</p>
    <p className={styles.resumeContact}>
      <a href={`mailto:${resumeEmail}`}>{resumeEmail}</a>
      <span aria-hidden="true"> · </span>
      <a href={resumeGitHub} target="_blank" rel="noopener noreferrer">GitHub ↗<span className="sr-only"> (opens in a new tab)</span></a>
    </p>
    <div className={styles.resumeActions}>
      <a className={styles.download} href={resumePath} download>Download résumé <span aria-hidden="true">↓</span></a>
    </div>
    <p className={styles.resumeSummary}>{resumeSummary}</p>

    <Section id="research" title="Research">
      <div className={`${styles.researchQuestion} ${styles.resumeResearch}`}>
        <p className={styles.questionLabel}>{resumeResearch.when}</p>
        <p className={styles.entryTitle}>{resumeResearch.title}</p>
        <ul className={styles.entryPoints}>{resumeResearch.points.map(point => <li key={point}><Rich text={point} /></li>)}</ul>
        <Links links={resumeResearch.links} name="Research" onNavigate={onNavigate} />
      </div>
    </Section>

    <Section id="projects" title="Projects">
      {resumeProjects.map(entry => <div key={entry.title} className={styles.entry}>
        <p className={styles.entryTitle}>{entry.title}<span className={styles.entryStatus}> · {entry.status}</span></p>
        <p className={styles.entryMeta}>{entry.stack}</p>
        <ul className={styles.entryPoints}>{entry.points.map(point => <li key={point}><Rich text={point} /></li>)}</ul>
        {entry.note && <p className={styles.entryText}>{entry.note}</p>}
        <Links links={entry.links} name={entry.title} onNavigate={onNavigate} />
      </div>)}
    </Section>

    <Section id="experience" title="Experience">
      <ol className={styles.timeline}>
        {resumeExperience.map(entry => <li key={entry.where} className={styles.entry}>
          <p className={styles.entryWhen}>{entry.when}</p>
          <p className={styles.entryTitle}>{entry.title}</p>
          <p className={styles.entryMeta}>{entry.where}</p>
          <ul className={styles.entryPoints}>{entry.points.map(point => <li key={point}><Rich text={point} /></li>)}</ul>
        </li>)}
      </ol>
    </Section>

    <Section id="education" title="Education">
      {resumeEducation.map(entry => <div key={entry.school} className={styles.entry}>
        <p className={styles.entryWhen}>{entry.when}</p>
        <p className={styles.entryTitle}>{entry.school}, {entry.where}</p>
        <p className={styles.entryMeta}>{entry.title}</p>
        {entry.points.length > 0 && <ul className={styles.entryPoints}>{entry.points.map(point => <li key={point}><Rich text={point} /></li>)}</ul>}
      </div>)}
    </Section>

    <Section id="skills" title="Skills">
      <dl className={styles.skills}>
        {resumeSkills.map(entry => <div key={entry.title}><dt>{entry.title}</dt><dd>{entry.text}</dd></div>)}
      </dl>
    </Section>

    <Section id="more" title="Additional">
      <p className={styles.entryText}>{resumeMore}</p>
    </Section>
    </div>
  </div>;
}
