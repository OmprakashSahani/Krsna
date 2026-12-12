import type { Metadata } from "next";
import { socialImage } from "./site";

// The original case-study metadata wording, shared by canonical panel URLs.
export const projectDetails = {
  "lerobot-state-atlas": { title: "LeRobot State Atlas", description: "Robot workspace intelligence: an editorial account of LeRobot dataset analysis, forward kinematics, spatial coverage, and ongoing environment reconstruction work." },
  "searcheval-lab": { title: "SearchEval Lab", description: "Search evaluation and benchmarking infrastructure with lexical retrieval baselines, ranking metrics, latency tracking, saved artifacts, and regression comparison." },
  "evidencepatch": { title: "EvidencePatch", description: "Evidence-governance and verification infrastructure for clinical-software maintenance, with deterministic dispositions, repository impact analysis, and provenance checks." },
  "codex-benchmark-guardian": { title: "Codex Benchmark Guardian", description: "Evidence-backed performance repair for pull requests: deterministic benchmark analysis, an immutable Repair Contract, a bounded Codex goal and a protected verification gate." },
  "thermalshift-ai": { title: "ThermalShift AI", description: "Thermal-aware scheduling for distributed AI workloads: FortyGuard temperature data, a site-by-hour thermal-stress grid and an OR-Tools CP-SAT scheduler." },
} as const;

export type ProjectSlug = keyof typeof projectDetails;

export function isProjectSlug(value: unknown): value is ProjectSlug {
  return typeof value === "string" && Object.hasOwn(projectDetails, value);
}

export function projectHref(slug: ProjectSlug) {
  return `/?panel=work&project=${slug}`;
}

export function projectMetadata(slug: ProjectSlug): Metadata {
  const { title, description } = projectDetails[slug];
  const socialTitle = `${title} — Omprakash Sahani`;
  return {
    title,
    description,
    alternates: { canonical: projectHref(slug) },
    openGraph: { type: "website", title: socialTitle, description, siteName: "Omprakash Sahani", images: [socialImage] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [socialImage] },
  };
}
