import { SIDE_BY_SIDE_MEDIA } from "./layout-media";

// The home page is composed for a 1530 × 724 window (a 15.6" laptop's browser). On other laptops and on tablets
// held sideways, the whole page is scaled so it fills the screen the way it fills that one: by the geometric
// mean of the width and height ratios, so a taller or wider screen shares the difference between both
// directions. The layout then sees a "fitted" window of innerWidth / fit × innerHeight / fit and adapts to that.
export const FIT_DESIGN = { width: 1530, height: 724 } as const;
// The fitted window is never narrower than this, so the two columns keep their room.
export const FIT_MIN_WIDTH = 1200;
// Within 1.5% of the design window nothing is scaled.
export const FIT_DEAD_ZONE = 0.015;

// The scale for a window, given how far the browser itself is zoomed since the page opened (zoom = 1 if not).
// Browser zoom shrinks innerWidth; multiplying it back keeps the scale where it was, so zooming still enlarges text.
export function fitScale(innerWidth: number, innerHeight: number, zoom = 1): number {
  const width = innerWidth * zoom, height = innerHeight * zoom;
  let scale = Math.sqrt((width / FIT_DESIGN.width) * (height / FIT_DESIGN.height));
  scale = Math.min(scale, innerWidth / FIT_MIN_WIDTH);
  return Math.abs(scale - 1) < FIT_DEAD_ZONE ? 1 : Number(scale.toFixed(4));
}

// Runs in the document's head, before the first paint, and on every resize. It writes --fit (the scale),
// --fit-transform and --fit-position for portfolio.module.css into its own style element; on two-column screens only.
export const FIT_SCRIPT = `(function(){var D=${JSON.stringify(FIT_DESIGN)},M=${FIT_MIN_WIDTH},Z=${FIT_DEAD_ZONE},q=matchMedia(${JSON.stringify(SIDE_BY_SIDE_MEDIA)}),r0=window.devicePixelRatio||1,el=document.createElement("style");el.id="screen-fit";document.head.appendChild(el);function fit(){var s=1;if(q.matches){var z=(window.devicePixelRatio||1)/r0,w=innerWidth*z,h=innerHeight*z;s=Math.sqrt(w/D.width*(h/D.height));s=Math.min(s,innerWidth/M);if(Math.abs(s-1)<Z)s=1;s=Number(s.toFixed(4));}el.textContent=s===1?"":":root{--fit:"+s+";--fit-transform:scale("+s+");--fit-position:fixed}";}fit();addEventListener("resize",fit);})();`;

// The scale in effect, for code that draws at device resolution (1 where nothing is scaled).
export function currentFit(): number {
  if (typeof document === "undefined") return 1;
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--fit"));
  return value > 0 ? value : 1;
}
