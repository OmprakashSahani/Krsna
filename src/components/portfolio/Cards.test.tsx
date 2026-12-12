// @vitest-environment jsdom
import { setTestUrl } from "@/test/portfolio-navigation";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PortfolioHub } from "./PortfolioHub";
import { AboutPath } from "./AboutPath";
import { sections } from "./sections";
import { postHref } from "@/data/writing";
import { projectHref } from "@/data/project-details";
import { nowUpdated } from "@/data/now";

beforeEach(() => {
  setTestUrl("/");
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const main = (view: ReturnType<typeof render>) => view.container.querySelector("main")!;
const scrim = (view: ReturnType<typeof render>) => view.container.querySelector<HTMLElement>("main > div[aria-hidden='true']")!;

it("opens every section on the right, with the column beside it still usable on wide screens", () => {
  const view = render(<PortfolioHub />);
  const stage = main(view).querySelector(":scope > div") as HTMLElement;
  for (const section of sections) {
    fireEvent.click(view.getByRole("button", { name: `${section.index} ${section.label}` }));
    const panel = view.getByRole("complementary");
    expect([section.id, panel.getAttribute("data-card")]).toEqual([section.id, "true"]);
    expect([section.id, main(view).getAttribute("data-panel")]).toEqual([section.id, "card"]);
    expect([section.id, stage.inert]).toEqual([section.id, false]);
  }
  expect(sections.every(section => section.card)).toBe(true);
});

it("closes a card when the dimmed page around it is clicked, and returns focus to its trigger", () => {
  const view = render(<PortfolioHub />);
  const trigger = view.getByRole("button", { name: "06 Writing" });
  fireEvent.click(trigger);
  expect(window.location.search).toBe("?panel=writing");
  fireEvent.click(scrim(view));
  expect(window.location.search).toBe("");
  expect(main(view).getAttribute("data-panel")).toBe("closed");
  expect(document.activeElement).toBe(trigger);
});

it("gives a case study in the Work card a contents list that scrolls to each part", () => {
  const scrolled = vi.fn();
  Element.prototype.scrollIntoView = scrolled;
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "03 Current work" }));
  const work = view.getByRole("complementary", { name: "03 / Current work" });
  expect(within(work).queryByRole("navigation", { name: "Contents" })).toBeNull();
  expect(work.getAttribute("data-long")).toBe("false");

  fireEvent.click(within(work).getByRole("link", { name: "EvidencePatch — View project" }));
  expect(work.getAttribute("data-long")).toBe("true");
  const contents = within(work).getByRole("navigation", { name: "Contents" });
  expect(within(contents).getAllByRole("button").map(button => button.textContent)).toEqual(["Overview", "The Problem", "Design Principle", "Architecture", "What I Built", "Measured Result", "Main Failure Mode", "Public Evidence Demo", "Boundaries"]);
  fireEvent.click(within(contents).getByRole("button", { name: "Measured Result" }));
  expect(scrolled).toHaveBeenCalledOnce();
  expect(scrolled.mock.contexts[0]).toBe(view.getByRole("heading", { name: "Measured Result" }));
  // Escape goes back to the list first, then closes the card.
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(window.location.search).toBe("?panel=work");
  expect(within(work).queryByRole("navigation", { name: "Contents" })).toBeNull();
});

it("gives About its contents list, and lists the other cards without one", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "01 About" }));
  const about = view.getByRole("complementary", { name: "01 / About" });
  const contents = within(about).getByRole("navigation", { name: "Contents" });
  expect(within(contents).getAllByRole("button").map(button => button.textContent)).toEqual(expect.arrayContaining(["I did not start with computers", "Beyond engineering"]));
  for (const name of ["06 Writing", "07 Demos"]) {
    fireEvent.click(view.getByRole("button", { name }));
    expect(view.queryByRole("navigation", { name: "Contents" })).toBeNull();
  }
  fireEvent.click(view.getByRole("link", { name: "Resume" }));
  expect(view.queryByRole("navigation", { name: "Contents" })).toBeNull();
});

it.each([projectHref("searcheval-lab"), postHref("measure-search-changes"), "/?panel=resume"])("serves %s already as a card", href => {
  setTestUrl(href);
  const html = new DOMParser().parseFromString(renderToStaticMarkup(<PortfolioHub />), "text/html");
  expect(html.querySelector("main")!.getAttribute("data-panel")).toBe("card");
  expect(html.querySelector('aside[data-open="true"]')!.getAttribute("data-card")).toBe("true");
});

it("says what's happening now, dated, and leads to a note", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "02 Now" }));
  const now = view.getByRole("complementary", { name: "02 / Now" });
  // Reading shares the right-hand panel, hidden, with its own date.
  expect(within(now).getAllByText(nowUpdated.label).find(date => !date.closest("[hidden]"))!.getAttribute("dateTime")).toBe(nowUpdated.date);
  expect(within(now).getAllByRole("heading", { level: 3 }).map(heading => heading.textContent)).toEqual(["Building", "Learning", "Open to", "Say hello"]);
  expect(within(now).getByRole("link", { name: "LeRobot State Atlas →" }).getAttribute("href")).toBe(projectHref("lerobot-state-atlas"));
  expect(within(now).getByRole("link", { name: /^The paper ↗/ }).getAttribute("href")).toBe("https://arxiv.org/abs/2509.23745");
  expect(within(now).getByRole("link", { name: "hello@omprakashsahani.com" }).getAttribute("href")).toBe("mailto:hello@omprakashsahani.com");
  fireEvent.click(within(now).getByRole("link", { name: "Research interest →" }));
  expect(window.location.search).toBe("?panel=research");
  fireEvent.click(view.getByRole("button", { name: "02 Now" }));
  fireEvent.click(within(now).getByRole("link", { name: "Leave a note →" }));
  expect(window.location.search).toBe("?panel=note");
});

it("mounts the demo videos only once Demos is opened, with captions on the introduction", () => {
  const view = render(<PortfolioHub />);
  expect(view.container.querySelector('video[src*="introduction"]')).toBeNull();
  fireEvent.click(view.getByRole("button", { name: "07 Demos" }));
  const demos = view.getByRole("complementary", { name: "07 / Demos" });
  expect(within(demos).getAllByRole("heading", { level: 3 }).map(heading => heading.textContent)).toEqual(["Introduction", "LeRobot State Atlas", "Codex Benchmark Guardian", "ThermalShift AI"]);
  const intro = demos.querySelector<HTMLVideoElement>('video[src*="introduction"]')!;
  expect(intro.getAttribute("preload")).toBe("none");
  expect(intro.querySelector("track[kind='captions']")).not.toBeNull();
  expect(within(demos).getByRole("link", { name: "ThermalShift AI — Live demo (opens in a new tab)" }).getAttribute("href")).toBe("https://thermalshift-ai.onrender.com/");
  fireEvent.click(within(demos).getByRole("link", { name: "LeRobot State Atlas — Case study" }));
  expect(window.location.search).toBe("?panel=work&project=lerobot-state-atlas");
});

it("draws the About path in as it comes into view, unless motion is reduced", () => {
  let reveal: IntersectionObserverCallback = () => {};
  vi.stubGlobal("IntersectionObserver", class { constructor(callback: IntersectionObserverCallback) { reveal = callback; } observe() {} disconnect() {} });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { callback(0); return 1; });
  const view = render(<AboutPath active />);
  const path = view.getByRole("list", { name: "Path so far" });
  expect(path.dataset.reveal).toBe("waiting");
  act(() => reveal([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
  expect(path.dataset.reveal).toBe("shown");
  view.rerender(<AboutPath active={false} />);
  expect(path.dataset.reveal).toBeUndefined();
  cleanup();

  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const still = render(<AboutPath active />);
  expect(still.getByRole("list", { name: "Path so far" }).dataset.reveal).toBeUndefined();
});
