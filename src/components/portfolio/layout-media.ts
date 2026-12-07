// The two home layouts. Phones, small tablets and portrait tablets up to 1100px wide (iPad Pro 12.9" and 13")
// stack the page top to bottom; landscape tablets and laptops set it side by side. Keep the CSS in step:
// portfolio.module.css and panels.module.css spell out the same two queries.
export const STACKED_MEDIA = "(max-width: 1000px), (max-width: 1100px) and (orientation: portrait)";
export const SIDE_BY_SIDE_MEDIA = "(min-width: 1101px), (min-width: 1001px) and (orientation: landscape)";
// For an image's sizes attribute, where a comma starts a new entry: "<full width on stacked screens>, <otherwise>".
export const stackedSizes = (stacked: string, otherwise: string) =>
  `(max-width: 1000px) ${stacked}, (max-width: 1100px) and (orientation: portrait) ${stacked}, ${otherwise}`;
