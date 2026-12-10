"use client";

import { sections, type PanelId, type SectionId } from "./sections";
import styles from "./portfolio.module.css";

// Every section, listed beside the name; it stays in view while sections are chosen.
export function MenuList({ intro, active, philosophy, onSelect, onPhilosophy }: {
  intro: boolean;
  active: PanelId | null;
  philosophy: boolean;
  onSelect: (id: SectionId) => void;
  onPhilosophy: () => void;
}) {
  const items = [...sections.map(item => ({ id: item.id as string, index: item.index, label: item.label, side: item.side as string })), { id: "philosophy", index: "09", label: "Personal philosophy", side: "" }];
  return <nav aria-label="All sections" className={styles.menuNav}>
    <ul id="hub-menu-list" className={styles.menuList} data-intro={intro}>
      {items.map((item, position) => <li key={item.id} style={{ "--i": position } as React.CSSProperties}>
        <button type="button" id={`hub-${item.id}`} data-section={item.id} aria-expanded={item.id === "philosophy" ? philosophy : active === item.id}
          aria-controls={item.side ? `portfolio-panel-${item.side}` : undefined}
          onClick={() => { if (item.id === "philosophy") onPhilosophy(); else onSelect(item.id as SectionId); }}>
          <span className={styles.navIndex}>{item.index}</span> {item.label}
        </button>
      </li>)}
    </ul>
  </nav>;
}
