// @vitest-environment jsdom
import { setTestUrl } from "@/test/portfolio-navigation";
import { cleanup, fireEvent, render, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PortfolioHub } from "./PortfolioHub";
import { portfolioState } from "./navigation-state";
import { postHref, postMetadata, postOrder, posts, type PostSlug } from "@/data/writing";
import { projectHref } from "@/data/project-details";
import { generateMetadata } from "@/app/(portfolio)/page";

beforeEach(() => {
  setTestUrl("/");
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function openWriting() {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "06 Writing" }));
  return { view, writing: view.getByRole("complementary", { name: "06 / Writing" }) };
}

it.each(postOrder)("opens %s inside the Writing panel and returns to the list", slug => {
  const { view, writing } = openWriting();
  const trigger = within(writing).getByRole("link", { name: `${posts[slug].title} — Read` });
  expect(trigger.getAttribute("href")).toBe(postHref(slug));
  fireEvent.click(trigger);
  expect(window.location.search).toBe(`?panel=writing&post=${slug}`);
  const post = within(writing).getByRole("article", { name: posts[slug].title });
  expect(within(post).getByRole("heading", { level: 3, name: posts[slug].title })).toBeTruthy();
  expect(post.querySelectorAll("h4[data-contents]").length).toBeGreaterThan(2);
  expect(document.activeElement?.textContent).toBe("← WRITING");
  const { project } = posts[slug];
  if (project) expect(within(post).getByRole("link", { name: /case study ↗$/ }).getAttribute("href")).toBe(projectHref(project));
  else expect(within(post).queryByRole("link", { name: /case study ↗$/ })).toBeNull();
  fireEvent.click(within(post).getByRole("button", { name: "← WRITING" }));
  expect(window.location.search).toBe("?panel=writing");
  expect(view.queryByRole("article", { name: posts[slug].title })).toBeNull();
});

it("closes a post with Escape first, then the panel, returning focus to the post's link", async () => {
  const { view, writing } = openWriting();
  fireEvent.click(within(writing).getByRole("link", { name: `${posts["measure-search-changes"].title} — Read` }));
  fireEvent.keyDown(document, { key: "Escape" });
  expect(window.location.search).toBe("?panel=writing");
  await waitFor(() => expect(document.activeElement?.id).toBe("post-view-measure-search-changes"));
  fireEvent.keyDown(document, { key: "Escape" });
  expect(window.location.search).toBe("");
  expect(view.getByRole("button", { name: "06 Writing" }).getAttribute("aria-expanded")).toBe("false");
});

it("opens a post-only link in Writing and ignores a post beside another section", () => {
  expect(portfolioState(undefined, undefined, "generation-and-governance")).toEqual({ section: "writing", project: null, post: "generation-and-governance" });
  expect(portfolioState("about", undefined, "generation-and-governance")).toEqual({ section: "about", project: null, post: null });
  expect(portfolioState("writing", undefined, "missing")).toEqual({ section: "writing", project: null, post: null });
  setTestUrl("/?post=where-robot-demonstrations-go");
  const view = render(<PortfolioHub />);
  expect(window.location.search).toBe("?panel=writing&post=where-robot-demonstrations-go");
  expect(view.getByRole("article", { name: posts["where-robot-demonstrations-go"].title })).toBeTruthy();
});

it("goes from a post to its case study in Current Work", () => {
  const { writing } = openWriting();
  fireEvent.click(within(writing).getByRole("link", { name: `${posts["generation-and-governance"].title} — Read` }));
  fireEvent.click(within(writing).getByRole("link", { name: "EvidencePatch case study ↗" }));
  expect(window.location.search).toBe("?panel=work&project=evidencepatch");
});

it("gives each post its own title, description and canonical link", async () => {
  for (const slug of postOrder as PostSlug[]) {
    expect(await generateMetadata({ searchParams: Promise.resolve({ panel: "writing", post: slug }) })).toEqual(postMetadata(slug));
    expect(postMetadata(slug).alternates).toEqual({ canonical: postHref(slug) });
  }
  const { writing } = openWriting();
  fireEvent.click(within(writing).getByRole("link", { name: `${posts["where-robot-demonstrations-go"].title} — Read` }));
  await waitFor(() => expect(document.title).toBe(`${posts["where-robot-demonstrations-go"].title} — Omprakash Sahani`));
});
