import type { Metadata } from "next";
import { socialImage } from "./site";
import { projectDetails, type ProjectSlug } from "./project-details";

const projectTitles = Object.fromEntries(Object.entries(projectDetails).map(([slug, details]) => [slug, details.title])) as Record<ProjectSlug, string>;

// A post can name a kind (Research, Reading notes) and the project it comes from; both show in its byline.
type Post = { title: string; description: string; date: string; minutes: number; kind?: string; project?: ProjectSlug };

// Notes on the work. The older three come from the case studies; their dates are when that work was finished,
// from the project's commit history on GitHub.
const postData = {
  "starting-my-first-paper": {
    title: "Starting my first paper: hours of robot data aren’t the same as coverage",
    description: "In ten episodes of a public dual-arm dataset, most of the space the arms visited was visited only once. That’s the question my first paper starts from.",
    date: "2026-12-12",
    minutes: 5,
    kind: "Research",
    project: "lerobot-state-atlas",
  },
  "reading-locoformer": {
    title: "Reading LocoFormer as a software engineer",
    description: "A robot policy that keeps about 18 seconds of memory instead of a few hundred milliseconds, explained through caches, ring buffers and context switches.",
    date: "2026-12-12",
    minutes: 5,
    kind: "Reading notes",
  },
  "generation-and-governance": {
    title: "Generation and governance are different jobs",
    description: "What separating them did on a synthetic benchmark: 11 of 12 cases verified became 12 of 12, at 1.75× the Codex calls and about 1.8× the solver time.",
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
} as const satisfies Record<string, Post>;

export type PostSlug = keyof typeof postData;
export const posts: Record<PostSlug, Post> = postData;
// Newest first; the list and the home page follow this order.
export const postOrder: PostSlug[] = ["starting-my-first-paper", "reading-locoformer", "generation-and-governance", "where-robot-demonstrations-go", "measure-search-changes"];

// The byline after the date: kind and project, when the post has them.
export function postByline(slug: PostSlug) {
  const { kind, project } = posts[slug];
  return [kind, project && projectTitles[project]].filter(Boolean).join(" · ");
}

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
