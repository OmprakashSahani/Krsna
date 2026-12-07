// @vitest-environment jsdom
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { AboutPanel } from "@/components/portfolio/AboutPanel";
import { ProjectDetailContent } from "@/components/projects/ProjectDetailContent";
import { PostDetail } from "@/components/writing/PostDetail";
import { projectDetails, type ProjectSlug } from "@/data/project-details";
import { postOrder, posts } from "@/data/writing";
import { recording, type NarrationId } from "@/data/narration";
import { narrationBlocks, narrationHash } from "./narration-text";

afterEach(cleanup);

const reads: [NarrationId, string, () => ReactElement][] = [
  ["about", "About Omprakash Sahani", () => <AboutPanel />],
  ...(Object.keys(projectDetails) as ProjectSlug[]).map(slug => [`project-${slug}`, `${projectDetails[slug].title} case study`,
    () => <ProjectDetailContent project={slug} onBack={() => {}} />] as [NarrationId, string, () => ReactElement]),
  ...postOrder.map(slug => [`post-${slug}`, posts[slug].title,
    () => <PostDetail post={slug} onBack={() => {}} onProject={() => {}} />] as [NarrationId, string, () => ReactElement]),
];

// tools/narration runs this file with NARRATION_EXPORT set to collect the text it turns into audio.
const exportTo = process.env.NARRATION_EXPORT;

it.each(reads)("%s: the recorded reading matches the page's text", (id, title, read) => {
  const root = render(read()).container.querySelector("[data-narration-root]");
  expect(root).not.toBeNull();
  const texts = narrationBlocks(root!).map(block => block.text);
  expect(texts.length).toBeGreaterThan(5);
  if (exportTo) {
    mkdirSync(exportTo, { recursive: true });
    writeFileSync(path.join(exportTo, `${id}.json`), JSON.stringify({ id, title, texts }, null, 2));
    return;
  }
  const audio = recording(id);
  expect(audio, `No recording for ${id}: see tools/narration/README.md`).toBeDefined();
  expect(audio!.hash, `The text of ${id} changed since its audio was made: see tools/narration/README.md`).toBe(narrationHash(texts));
  expect(audio!.starts).toHaveLength(texts.length);
  expect(existsSync(path.join("public", audio!.src))).toBe(true);
});

it("reads the story and leaves out the side column, the glance strip and the controls", () => {
  const root = render(<ProjectDetailContent project="evidencepatch" onBack={() => {}} />).container.querySelector("[data-narration-root]")!;
  const texts = narrationBlocks(root).map(block => block.text);
  expect(texts[0]).toBe("EvidencePatch");
  expect(texts).toContain("Fresh medical evidence is not automatically actionable medical evidence.");
  expect(texts).toContain("Plain Codex · 11 / 12 verified: 91.67%");
  for (const left of ["Project / Evidence Governance", "At a glance", "Research prototype", "← CURRENT WORK"])
    expect(texts.some(text => text.includes(left))).toBe(false);
});
