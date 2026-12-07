import { OptimizationOrbit } from "./OptimizationOrbit";
import { FourROrbit, reviews } from "./FourROrbit";
import { MoonGlobe } from "./MoonGlobe";
import { NoteOrbit } from "./NoteOrbit";
import styles from "./portfolio.module.css";

export function CentralSystem({ paused, onToggleMotion, onPlayIntroduction }: {
  paused: boolean;
  onToggleMotion: () => void;
  onPlayIntroduction: (opener: HTMLElement) => void;
}) {
  return <>
    {/* The legend sits in the stage's lower-left corner, under the profile, on desktop and just above the diagram on phones. */}
    <div id="hub-legend" className={styles.legend}>
      <button type="button" className={styles.introductionCue} aria-haspopup="dialog" aria-controls="introduction-dialog" onClick={event => onPlayIntroduction(event.currentTarget)}>
        <span className={styles.cueMark} aria-hidden="true">▶</span> Select the moon · 70-sec intro
      </button>
      <p className={styles.legendTitle}><span className={styles.captionMark} aria-hidden="true">□</span> 4R SYSTEM</p>
      <p className={styles.legendNote}>{"// personal review heuristic"}</p>
      <p className={styles.legendLoop}>review → learn → adjust → continue</p>
    </div>
    <div className={styles.instrument} data-paused={paused}>
      <div className={styles.system}>
        <svg viewBox="0 0 640 640" className={styles.diagram} role="img" aria-labelledby="system-description">
          <title id="system-description">An iterative learning system: parameters, prediction, loss, gradient, and updated parameters. The personal 4R review: repeat what worked well; refine what was average; rectify what went wrong; reject what no longer serves.</title>
          <g transform="translate(320 320)" aria-hidden="true">
            {/* Construction marks sit outside the orbits; the corner brackets frame the Moon. */}
            <g className={styles.construction}>
              <path d="M -235 0 H -140 M 140 0 H 235 M 0 -235 V -140 M 0 140 V 235" />
              <path d="M -64 -76 H -77 V -64 M 64 -76 H 77 V -64 M -77 64 V 76 H -64 M 77 64 V 76 H 64" />
              <g transform="scale(1.22)">
                <path d="M -205 -157 L -205 132 L -163 165 M 170 -181 L 199 -153 L 199 126" strokeDasharray="2 6" />
                <ellipse rx="186" ry="177" transform="rotate(-28)" strokeDasharray="1 9" />
                <path d="M -268 -53 h 10 m -5 -5 v 10 M 259 89 h 10 m -5 -5 v 10" />
                <path d="m -184 145 15 -23 13 5 17 -20" />
                <circle cx="-184" cy="145" r="3" /><circle cx="-169" cy="122" r="3" /><circle cx="-156" cy="127" r="3" /><circle cx="-139" cy="107" r="3" />
                <rect x="181" y="-130" width="6" height="6" />
              </g>
            </g>
            <NoteOrbit />
            <OptimizationOrbit />
            <FourROrbit />
          </g>
        </svg>
        <button
          id="hub-introduction"
          type="button"
          className={styles.moonButton}
          aria-label="Play Omprakash’s introduction video"
          aria-haspopup="dialog"
          aria-controls="introduction-dialog"
          onClick={event => onPlayIntroduction(event.currentTarget)}
        >
          <MoonGlobe paused={paused} />
        </button>
      </div>
    </div>
    {/* Phones and portrait tablets only, under the diagram: it's too small there to carry each step's meaning. */}
    <ul className={styles.legendMeaning} aria-label="The 4R review">{reviews.map(([name, meaning]) => <li key={name}>
      <span className={styles.meaningName}>{name[0] + name.slice(1).toLowerCase()}</span> <span>{meaning}</span>
    </li>)}</ul>
    {/* Outside the legend so it stays available when a panel hides the legend (WCAG 2.2.2). */}
    <button type="button" className={styles.motionControl} aria-pressed={paused} onClick={onToggleMotion}>{paused ? "Resume motion" : "Pause motion"}<span aria-hidden="true"> {paused ? "+" : "Ⅱ"}</span></button>
  </>;
}
