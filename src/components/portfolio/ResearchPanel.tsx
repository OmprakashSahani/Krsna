import { nowPaper } from "@/data/now";
import { projectHref, type ProjectSlug } from "@/data/project-details";
import { sectionHref } from "./navigation-state";
import styles from "./panels.module.css";

// Research interest, in Omprakash's words (December 2026): two questions he is working on, each tied to its
// evidence, then the areas around them. Update each status as it changes (e.g. "paper in preparation", then a
// "preprint ↗" link once it is on arXiv).
type Related = { label: string; slug: ProjectSlug } | { label: string; href: string };
const questions: { question: string; text: string; trace: string; status: string; related: Related }[] = [
  {
    question: "Does demonstration coverage predict policy success?",
    text: "Robot-learning datasets are usually described by episodes and hours, not by where the robot actually went. I’m measuring how much of the reachable workspace open dual-arm datasets cover, and testing in simulation whether training on higher-coverage data produces better policies.",
    trace: "coverage → data → policy",
    status: "in progress since December 2026",
    related: { label: "LeRobot State Atlas", slug: "lerobot-state-atlas" },
  },
  {
    question: "How much memory does a robot policy need to adapt?",
    text: "Recent work such as LocoFormer adapts to unfamiliar robot bodies by attending over a long history of its own experience. I want to understand how adaptation improves as that history grows, and what the memory costs to run at real-time control rates.",
    trace: "history → context → adaptation",
    status: "reading and planning, my next project",
    related: { label: `LocoFormer (${nowPaper.venue})`, href: nowPaper.href },
  },
];

const areas = [
  ["Robot-learning data", "coverage, quality and curation of demonstrations for imitation learning."],
  ["Long-context models", "attention, KV caching and memory, in language models and in robot policies."],
  ["ML systems", "training and inference efficiency, memory, latency and profiling."],
  ["AI evaluation", "benchmarks, retrieval quality and regression testing; knowing what a number actually supports."],
];

function follow(event: React.MouseEvent, action: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  action();
}

export function ResearchPanel({ onNavigate, onNote }: { onNavigate: (href: string) => void; onNote: () => void }) {
  return <>
    <p className={styles.intro}>Two questions I’m working on, and the areas around them.</p>
    <ol className={styles.questions} role="list">{questions.map(({ question, text, trace, status, related }, index) => <li key={question} className={styles.researchQuestion}>
      <p className={styles.questionLabel}>Question 0{index + 1}</p>
      <h3>{question}</h3>
      <p>{text}</p>
      <p className={styles.annotation}>{trace}</p>
      <dl className={styles.questionMeta}>
        <div><dt>Status</dt><dd>{status}</dd></div>
        <div><dt>Related</dt><dd>{"slug" in related
          ? <a href={projectHref(related.slug)} onClick={event => follow(event, () => onNavigate(projectHref(related.slug)))}>{related.label} →</a>
          : <a href={related.href} target="_blank" rel="noopener noreferrer">{related.label} ↗<span className="sr-only"> (opens in a new tab)</span></a>}</dd></div>
      </dl>
    </li>)}</ol>
    <section aria-labelledby="research-areas" className={styles.areasSection}>
      <h3 id="research-areas" className={styles.nowHeading}>Areas I follow</h3>
      <ul className={styles.areas} role="list">{areas.map(([name, text]) => <li key={name}><span>{name}:</span> {text}</li>)}</ul>
    </section>
    <p className={styles.researchClosing}>
      Working on something related? I’d like to hear from you: <a href="mailto:hello@omprakashsahani.com">hello@omprakashsahani.com</a>
      <span aria-hidden="true"> · </span><a href={sectionHref("note")} onClick={event => follow(event, onNote)}>Leave a note →</a>
    </p>
  </>;
}
