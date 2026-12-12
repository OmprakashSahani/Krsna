import { readingDone, readingLists, readingNow, readingUpdated, type Paper } from "@/data/reading";
import styles from "./panels.module.css";

function follow(event: React.MouseEvent, action: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  action();
}

// One paper: title, then authors · venue · Paper ↗ (· My notes →), then why it is on the list (or, once read,
// what he took from it).
function PaperEntry({ paper, onNavigate, notesLabel = "Notes" }: { paper: Paper; onNavigate: (href: string) => void; notesLabel?: string }) {
  const notes = paper.notes;
  return <>
    <p className={styles.paperTitle}>{paper.title}</p>
    <p className={styles.paperMeta}>
      {paper.authors} · {paper.venue} · <a href={paper.href} target="_blank" rel="noopener noreferrer" aria-label={`${paper.title}: paper (opens in a new tab)`}>Paper ↗</a>
      {notes && <> · <a href={notes} onClick={event => follow(event, () => onNavigate(notes))}>{notesLabel} →</a></>}
    </p>
    {paper.took ? <p className={styles.paperWhy}><span>What I took from it:</span> {paper.took}</p>
      : paper.why && <p className={styles.paperWhy}><span>Why:</span> {paper.why}</p>}
  </>;
}

// Each list's first number, so the numbering runs on across both lists.
const listStarts = readingLists.map((_, index) => 1 + readingLists.slice(0, index).reduce((sum, list) => sum + list.papers.length, 0));

// Reading: the papers behind the research, numbered across both lists. Only "Reading now" is purple.
export function ReadingPanel({ onNavigate }: { onNavigate: (href: string) => void }) {
  return <>
    <p className={styles.intro}>The papers behind my research, in the order I’m reading them. I add a note to each one as I finish it.</p>
    <p className={styles.annotation}>Updated <time dateTime={readingUpdated.date}>{readingUpdated.label}</time></p>

    <section className={`${styles.researchQuestion} ${styles.readingNow}`} aria-labelledby="reading-now">
      <h3 id="reading-now" className={styles.questionLabel}>Reading now</h3>
      <PaperEntry paper={readingNow} onNavigate={onNavigate} notesLabel="My notes" />
    </section>

    {readingLists.map((list, index) => {
      const first = listStarts[index];
      return <section key={list.title} className={styles.readingList} aria-labelledby={`reading-${first}`}>
        <h3 id={`reading-${first}`} className={styles.nowHeading}>Reading list · {list.title}</h3>
        <ol start={first}>{list.papers.map(paper => <li key={paper.href}><PaperEntry paper={paper} onNavigate={onNavigate} /></li>)}</ol>
      </section>;
    })}

    {readingDone.length > 0 && <section className={styles.readingList} aria-labelledby="reading-done">
      <h3 id="reading-done" className={styles.nowHeading}>Read</h3>
      <ul>{readingDone.map(paper => <li key={paper.href}><PaperEntry paper={paper} onNavigate={onNavigate} /></li>)}</ul>
    </section>}
  </>;
}
