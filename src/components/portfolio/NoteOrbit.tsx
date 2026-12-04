import styles from "./portfolio.module.css";

// The update rule and the loop's verbs orbit the chakra as an inscription, one on each side.
// Text that follows the circle stays clear of the chakra and its corner brackets (r ≈ 108)
// at every angle. The main circle runs clockwise from the bottom, so the left, top and right
// labels sit at 25%, 50% and 75% of it; the bottom label runs anticlockwise so it reads at rest.
export function NoteOrbit() {
  return (
    <g className={styles.noteOrbit}>
      <path id="note-orbit" d="M 0 123 A 123 123 0 1 1 0 -123 A 123 123 0 1 1 0 123" fill="none" />
      <path id="note-orbit-lower" d="M -132 0 A 132 132 0 0 0 132 0" fill="none" />
      <text className={styles.noteText}>
        <textPath href="#note-orbit" startOffset="25%" textAnchor="middle" className={styles.mathLabel}>∇L(θ)</textPath>
      </text>
      <text className={styles.noteText}>
        <textPath href="#note-orbit" startOffset="50%" textAnchor="middle">LEARN / UPDATE</textPath>
      </text>
      <text className={styles.noteText}>
        <textPath href="#note-orbit" startOffset="75%" textAnchor="middle" className={styles.mathLabel}>θ − η∇L</textPath>
      </text>
      <text className={styles.noteText}>
        <textPath href="#note-orbit-lower" startOffset="50%" textAnchor="middle">
          <tspan className={styles.iterateSymbol}>↺</tspan>
          <tspan dx="3">ITERATE</tspan>
        </textPath>
      </text>
    </g>
  );
}
