// The eight sections around the Moon. The big ones open as a card in the centre, over the blurred home
// page like the profile card; the small ones slide in beside the Moon.
export const sections = [
  { id: "about", index: "01", label: "About", side: "left", card: true },
  { id: "now", index: "02", label: "Now", side: "right", card: false },
  { id: "work", index: "03", label: "Current work", side: "left", card: true },
  { id: "favorites", index: "04", label: "Favorites", side: "right", card: false },
  { id: "research", index: "05", label: "Research interest", side: "right", card: false },
  { id: "writing", index: "06", label: "Writing", side: "left", card: true },
  { id: "demos", index: "07", label: "Demos", side: "left", card: true },
  { id: "note", index: "08", label: "Leave a note", side: "right", card: false },
] as const;
export type SectionId = typeof sections[number]["id"];

// The résumé opens from RESUME beside the profile icon, not from the ring around the Moon.
export const panelDefinitions = [...sections, { id: "resume", label: "Resume", side: "left", card: true }] as const;
export type PanelId = typeof panelDefinitions[number]["id"];
export type PanelDefinition = { id: PanelId; label: string; side: "left" | "right"; card: boolean; index?: string };
