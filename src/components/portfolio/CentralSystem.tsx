import styles from "./portfolio.module.css";

// Pause motion: it stops the Moons, the rings and the line's pulse. Shown with Personal philosophy.
export function CentralSystem({ paused, onToggleMotion }: { paused: boolean; onToggleMotion: () => void }) {
  return <button type="button" className={styles.motionControl} aria-pressed={paused} onClick={onToggleMotion}>{paused ? "Resume motion" : "Pause motion"}<span aria-hidden="true"> {paused ? "+" : "Ⅱ"}</span></button>;
}
