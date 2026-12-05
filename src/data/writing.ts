import type { Metadata } from "next";
import { socialImage } from "./site";
import type { ProjectSlug } from "./project-details";

// Notes written from the case studies: each post names the project it comes from.
// Each date is when that work was finished, from the project's commit history on GitHub.
export const posts = {
  "generation-and-governance": {
    title: "Generation and governance are different jobs",
    description: "What separating them did on a synthetic benchmark: 11 of 12 cases verified became 12 of 12, at about 1.8× the solver time.",
    date: "2026-08-30",
    minutes: 4,
    project: "evidencepatch",
  },
  "measure-search-changes": {
    title: "A search change isn't better until it's measured",
    description: "Why I built reproducible benchmark runs, per-query reports and regression thresholds instead of trusting spot checks.",
    date: "2026-07-13",
    minutes: 4,
    project: "searcheval-lab",
  },
  "where-robot-demonstrations-go": {
    title: "Where do robot demonstrations actually go?",
    description: "Turning joint states into tool trajectories and workspace coverage, so a robot dataset can be read as space instead of rows.",
    date: "2026-08-01",
    minutes: 4,
    project: "lerobot-state-atlas",
  },
} as const satisfies Record<string, { title: string; description: string; date: string; minutes: number; project: ProjectSlug }>;

export type PostSlug = keyof typeof posts;
// Newest first; the list and the home page follow this order.
export const postOrder: PostSlug[] = ["generation-and-governance", "where-robot-demonstrations-go", "measure-search-changes"];

export function isPostSlug(value: unknown): value is PostSlug {
  return typeof value === "string" && Object.hasOwn(posts, value);
}

export function postHref(slug: PostSlug) {
  return `/?panel=writing&post=${slug}`;
}

export function formatPostDate(date: string) {
  // Month and year: the date marks when the work was done, not a publishing time.
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function postMetadata(slug: PostSlug): Metadata {
  const { title, description } = posts[slug];
  const socialTitle = `${title} — Omprakash Sahani`;
  return {
    title,
    description,
    alternates: { canonical: postHref(slug) },
    openGraph: { type: "article", title: socialTitle, description, siteName: "Omprakash Sahani", images: [socialImage], authors: ["Omprakash Sahani"] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [socialImage] },
  };
}
