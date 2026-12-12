"use client";

import { useEffect, useRef } from "react";
import { projectDetails, type ProjectSlug } from "@/data/project-details";
import LeRobotStateAtlasContent from "./LeRobotStateAtlasContent";
import SearchEvalLabContent from "./SearchEvalLabContent";
import EvidencePatchContent from "./EvidencePatchContent";
import CodexBenchmarkGuardianContent from "./CodexBenchmarkGuardianContent";
import ThermalShiftAiContent from "./ThermalShiftAiContent";
import styles from "./project-detail-content.module.css";

const content = {
  "lerobot-state-atlas": LeRobotStateAtlasContent,
  "searcheval-lab": SearchEvalLabContent,
  evidencepatch: EvidencePatchContent,
  "codex-benchmark-guardian": CodexBenchmarkGuardianContent,
  "thermalshift-ai": ThermalShiftAiContent,
};

// Body content only: Work's existing SidePanel owns the header, surface and scroll.
export function ProjectDetailContent({ project, onBack, onNavigate }: { project: ProjectSlug; onBack: () => void; onNavigate?: (href: string) => void }) {
  const back = useRef<HTMLButtonElement>(null);
  const Content = content[project];

  useEffect(() => { back.current?.focus({ preventScroll: true }); }, [project]);

  // data-narration-root: what Listen reads; its headings marked data-contents list beside it in the card.
  return <section className={styles.detail} aria-label={`${projectDetails[project].title} case study`} data-project={project} data-narration-root>
    <button ref={back} className={styles.back} type="button" onClick={onBack} data-panel-autofocus>← CURRENT WORK</button>
    <Content key={project} onNavigate={onNavigate} />
  </section>;
}
