import styles from "./portfolio.module.css";

// Radius of the optimization orbit; it leaves a clear gap outside the note orbit (r ≈ 135).
const RADIUS = 184;
const steps = ["θₜ", "fθ(x)", "ŷ", "L(y, ŷ)", "∇θL", "θₜ₊₁"];

export function OptimizationOrbit() {
  return (
    <g className={styles.optimization}>
      <circle r={RADIUS} className={styles.orbitTrack} />
      {steps.map((step, index) => {
        const angle = index * 60 - 90;
        return (
          <g key={step} transform={`rotate(${angle})`}>
            <path d="M 174.0 59.9 A 184 184 0 0 1 138.9 120.7" className={styles.direction} />
            <path d="M 145.9 118.8 L 138.9 120.7 L 139.8 113.6" className={styles.direction} />
            <g transform={`translate(${RADIUS} 0) rotate(${-angle})`}>
              <g className={styles.optimizationText}>
                <rect x="-32" y="-14" width="64" height="28" rx="14" className={styles.labelGround} />
                <text textAnchor="middle" dy="5" className={styles.formula}>{step}</text>
              </g>
            </g>
          </g>
        );
      })}
    </g>
  );
}
