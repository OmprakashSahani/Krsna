import { nowBuilding, nowEmail, nowHello, nowLearning, nowOpenTo, nowUpdated } from "@/data/now";
import { projectHref } from "@/data/project-details";
import { sectionHref } from "./navigation-state";
import styles from "./panels.module.css";

function follow(event: React.MouseEvent, action: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  action();
}

// Now: what I'm building and what I'm open to, with the date it was last true.
export function NowPanel({ onNavigate, onNote }: { onNavigate: (href: string) => void; onNote: () => void }) {
  return <div className={styles.now}>
    <p className={styles.annotation}>Updated <time dateTime={nowUpdated.date}>{nowUpdated.label}</time></p>
    <section aria-labelledby="now-building">
      <h3 id="now-building" className={styles.nowHeading}>Building</h3>
      {nowBuilding.map(item => "slug" in item
        ? <div key={item.title} className={styles.nowItem}>
          <a href={projectHref(item.slug)} onClick={event => follow(event, () => onNavigate(projectHref(item.slug)))}>{item.title} →</a>
          <p>{item.text}</p>
        </div>
        : <div key={item.title} className={`${styles.researchQuestion} ${styles.nowFocus}`}>
          <p className={styles.questionLabel}>Current focus</p>
          <h4>{item.title}</h4>
          <p>{item.text}</p>
          <dl className={styles.questionMeta}>
            <div><dt>Target</dt><dd>{item.target}</dd></div>
            <div><dt>Related</dt><dd><a href={sectionHref(item.section)} onClick={event => follow(event, () => onNavigate(sectionHref(item.section)))}>{item.label} →</a></dd></div>
          </dl>
        </div>)}
    </section>
    <section aria-labelledby="now-learning" className={styles.nowHighlight}>
      <h3 id="now-learning" className={styles.nowHeading}>Learning</h3>
      {nowLearning.map(({ text, title, link }) => <p key={text} className={styles.nowLine}>
        {title ? <>{text.split("{title}")[0]}<cite>{title}</cite>{text.split("{title}")[1]}</> : text}{link && <>{" "}<a href={link.href} target="_blank" rel="noopener noreferrer">{link.label} ↗<span className="sr-only"> (opens in a new tab)</span></a></>}
      </p>)}
    </section>
    <section aria-labelledby="now-open">
      <h3 id="now-open" className={styles.nowHeading}>Open to</h3>
      {nowOpenTo.map(line => <p key={line} className={styles.nowLine}>{line}</p>)}
    </section>
    <section aria-labelledby="now-hello">
      <h3 id="now-hello" className={styles.nowHeading}>Say hello</h3>
      <p className={styles.nowLine}>{nowHello}</p>
      <p className={styles.nowContact}>
        <a href={`mailto:${nowEmail}`}>{nowEmail}</a>
        <span aria-hidden="true"> · </span>
        <a href={sectionHref("note")} onClick={event => follow(event, onNote)}>Leave a note →</a>
      </p>
    </section>
  </div>;
}
