// The two home layouts. Phones, small tablets and portrait tablets up to 1100px wide (iPad Pro 12.9" and 13")
// stack the page top to bottom; landscape tablets and laptops set it side by side, and so does a phone held sideways
// in desktop mode (a touch screen laid out 960-1000px wide). Keep the CSS in step: portfolio.module.css,
// philosophy.module.css, panels.module.css and ProfileCard.module.css spell out the same two queries.
export const STACKED_MEDIA = "(max-width: 959px), (max-width: 1100px) and (orientation: portrait), (max-width: 1000px) and (pointer: fine), (max-width: 1000px) and (pointer: none)";
export const SIDE_BY_SIDE_MEDIA = "(min-width: 1101px), (min-width: 1001px) and (orientation: landscape), (min-width: 960px) and (orientation: landscape) and (pointer: coarse)";
// For an image's sizes attribute, where a comma starts a new entry: "<full width on stacked screens>, <otherwise>".
export const stackedSizes = (stacked: string, otherwise: string) =>
  `(max-width: 959px) ${stacked}, (max-width: 1100px) and (orientation: portrait) ${stacked}, (max-width: 1000px) and (pointer: fine) ${stacked}, (max-width: 1000px) and (pointer: none) ${stacked}, ${otherwise}`;
// Phones, upright and sideways (not tablets): the stacked layout on a narrow or a short screen.
export const PHONE_MEDIA = "(max-width: 699px), (max-width: 959px) and (max-height: 500px)";
