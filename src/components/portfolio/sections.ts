export const sections = [
  { id: "about", index: "01", label: "About", side: "left" },
  { id: "resume", index: "02", label: "Resume", side: "left" },
  { id: "work", index: "03", label: "Current work", side: "left" },
  { id: "favorites", index: "04", label: "Favorites", side: "right" },
  { id: "research", index: "05", label: "Research interest", side: "right" },
  // Writing is hidden until the first post. To bring it back, restore
  // { id: "writing", index: "06", label: "Writing", side: "right" } here, renumber the
  // two below, and add `writing: <WritingPanel />` to the panels in PortfolioHub.
  { id: "contact", index: "06", label: "Contact", side: "right" },
  { id: "note", index: "07", label: "Leave a note", side: "right" },
] as const;
export type SectionId = typeof sections[number]["id"];

export const panelDefinitions = sections;
export type PanelId = typeof panelDefinitions[number]["id"];
export type PanelDefinition = { id: PanelId; label: string; side: "left" | "right"; index?: string };
