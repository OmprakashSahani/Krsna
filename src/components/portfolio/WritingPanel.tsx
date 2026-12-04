import styles from "./panels.module.css";

export function WritingPanel() {
  return <div className={styles.writing}><span className={styles.annotation} aria-hidden="true">[ … ]</span><h3 className={styles.title}>The first post is on its way.</h3><p>Notes on ML systems, evaluation, and what I learn while building.</p></div>;
}
