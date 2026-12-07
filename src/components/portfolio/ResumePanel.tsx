import Image from "next/image";
import type { ReactNode } from "react";
import { profileWorkSetup, resumePath } from "@/data/profile";
import { resumeEducation, resumeExperience, resumeMore, resumePage, resumeProjects, resumeRecognition, resumeSkills, resumeSummary, type ResumeLink } from "@/data/resume";
import { stackedSizes } from "./layout-media";
import styles from "./panels.module.css";

// **…** in the résumé text is what the PDF sets in bold.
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

// The résumé card: the page as it looks on paper beside the same résumé as text, with one Download button.
// On a phone the text comes first.
export function ResumePanel({ onNavigate }: { onNavigate: (href: string) => void }) {
  return <div className={styles.resumeLayout}>
    <a className={styles.resumePage} href={resumePath} target="_blank" rel="noopener noreferrer">
      <Image src={resumePage.src} alt="Omprakash Sahani’s résumé, page 1" width={resumePage.width} height={resumePage.height} sizes={stackedSizes("100vw", "540px")} />
      <span>Open the PDF ↗<span className="sr-only"> (opens in a new tab)</span></span>
    </a>
    <div className={styles.resume}>
    <h3 className={styles.title}>Omprakash Sahani</h3>
    <p className={styles.resumeRole}>Software Engineer · ML Systems</p>
    <p className={styles.annotation}>{profileWorkSetup}</p>
    <div className={styles.resumeActions}>
      <a className={styles.download} href={resumePath} download>Download résumé <span aria-hidden="true">↓</span></a>
    </div>
    <p className={styles.resumeSummary}>{resumeSummary}</p>

    <Section id="experience" title="Experience">
      <ol className={styles.timeline}>
        {resumeExperience.map(entry => <li key={entry.title} className={styles.entry}>
          <p className={styles.entryWhen}>{entry.when} · {entry.where}</p>
          <p className={styles.entryTitle}>{entry.title}</p>
          <p className={styles.entryMeta}>{entry.role}</p>
          <ul className={styles.entryPoints}>{entry.points.map(point => <li key={point}><Rich text={point} /></li>)}</ul>
          <Links links={entry.links} name={entry.title} onNavigate={onNavigate} />
        </li>)}
      </ol>
    </Section>

    <Section id="projects" title="Projects">
      {resumeProjects.map(entry => <div key={entry.title} className={styles.entry}>
        <p className={styles.entryTitle}>{entry.title}{entry.status && <span className={styles.entryStatus}> · {entry.status}</span>}</p>
        <p className={styles.entryText}>{entry.text}</p>
        <Links links={entry.links} name={entry.title} onNavigate={onNavigate} />
      </div>)}
    </Section>

    <Section id="recognition" title="Hackathons & challenges">
      {resumeRecognition.map(entry => <div key={entry.title} className={styles.entry}>
        <p className={styles.entryTitle}>{entry.title} <span className={styles.entryStatus}>– {entry.project}</span></p>
        <p className={styles.entryText}><Rich text={entry.text} /></p>
        <Links links={entry.links} name={entry.project} onNavigate={onNavigate} />
      </div>)}
    </Section>

    <Section id="skills" title="Technical skills">
      <dl className={styles.skills}>
        {resumeSkills.map(entry => <div key={entry.title}><dt>{entry.title}</dt><dd>{entry.text}</dd></div>)}
      </dl>
    </Section>

    <Section id="education" title="Education">
      {resumeEducation.map(entry => <div key={entry.school} className={styles.entry}>
        <p className={styles.entryWhen}>{entry.when} · {entry.where}</p>
        <p className={styles.entryTitle}>{entry.school}</p>
        <p className={styles.entryMeta}>{entry.title} · {entry.result}</p>
        {entry.note && <p className={styles.entryText}>{entry.note}</p>}
      </div>)}
    </Section>

    <Section id="more" title="More">
      <dl className={styles.skills}>
        {resumeMore.map(entry => <div key={entry.title}><dt>{entry.title}</dt><dd><Rich text={entry.text} /></dd></div>)}
      </dl>
    </Section>
    </div>
  </div>;
}
