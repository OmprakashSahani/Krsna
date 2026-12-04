import styles from "./portfolio.module.css";

export const reviews = [
  ["REPEAT", "what worked well"],
  ["REFINE", "what was average"],
  ["RECTIFY", "what went wrong"],
  ["REJECT", "what no longer serves"],
];

// Radius of the outer review ring; it leaves a clear gap outside the optimization orbit (r = 184).
const RADIUS = 307;

export function FourROrbit() {
  return (
    <g className={styles.reviewOrbit}>
      {/* Broken arcs and offset observations describe a review path, not a badge. */}
      {reviews.map(([title, description], index) => {
        const angle = -index * 90 - 60;
        return (
          <g key={title} transform={`rotate(${angle})`}>
            <path d="M 276.2 -134.2 A 307 307 0 0 0 159.2 -262.5" className={styles.reviewTrack} />
            <path d="m 168.3 -261.4 -7 -1 2 7" className={styles.direction} />
            <g transform={`translate(${RADIUS} 0) rotate(${-angle})`}>
              <g className={styles.reviewText}>
                <rect x="-79" y="-19" width="158" height="49" className={styles.labelGround} />
                <text textAnchor="middle" className={styles.reviewName}>{title}</text>
                <text textAnchor="middle" y="19" className={styles.reviewDescription}>{description}</text>
                <circle cy="-26" r="2.5" className={styles.observation} />
              </g>
            </g>
          </g>
        );
      })}
    </g>
  );
}
