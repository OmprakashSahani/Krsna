import styles from "./portfolio.module.css";

// Geometry is computed once at module load, so server and client markup match.
const point = (radius: number, angle: number) =>
  `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;

// 24 hooked teeth lean clockwise, the direction the chakra turns.
const TEETH = 24;
const step = (2 * Math.PI) / TEETH;
const teeth = Array.from({ length: TEETH }, (_, index) => {
  const angle = index * step;
  return `${index ? "L" : "M"} ${point(48, angle)} Q ${point(55.8, angle + step * 0.35)} ${point(60, angle + step * 0.92)} L ${point(48, angle + step)}`;
}).join(" ") + " Z";

const spokes = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6;
  return `M ${point(13, angle - 0.11)} L ${point(41, angle)} L ${point(13, angle + 0.11)} Z`;
});

export function SudarshanChakra({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-62 -62 124 124" aria-hidden="true" focusable="false">
      <g className={styles.chakraInk}>
        <path d={teeth} />
        <circle r="48" />
        <circle r="40" className={styles.chakraCut} />
        <circle r="36.5" className={styles.chakraRing} />
        {spokes.map(spoke => <path key={spoke} d={spoke} />)}
        <circle r="13" />
        <circle r="6.5" className={styles.chakraCut} />
        <circle r="3" />
      </g>
    </svg>
  );
}
