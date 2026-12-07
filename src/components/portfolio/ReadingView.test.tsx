// @vitest-environment jsdom
import { setTestUrl } from "@/test/portfolio-navigation";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PortfolioHub } from "./PortfolioHub";
import { postHref } from "@/data/writing";
import { projectHref } from "@/data/project-details";

beforeEach(() => {
  setTestUrl("/");
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const main = (view: ReturnType<typeof render>) => view.container.querySelector("main")!;
const toggle = (panel: HTMLElement) => within(panel).getByRole("button", { name: "Reading view" });

it("opens a case study in the reading view, with its contents, and lets it go back to the side panel", () => {
  const scrolled = vi.fn();
  Element.prototype.scrollIntoView = scrolled;
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "03 Current work" }));
  const work = view.getByRole("complementary", { name: "03 / Current work" });
  expect(within(work).queryByRole("button", { name: "Reading view" })).toBeNull();
  expect(main(view).getAttribute("data-reading")).toBe("false");

  fireEvent.click(within(work).getByRole("link", { name: "EvidencePatch — View project" }));
  expect(main(view).getAttribute("data-reading")).toBe("true");
  expect(work.getAttribute("data-reading")).toBe("true");
  const contents = within(work).getByRole("navigation", { name: "Contents" });
  const entries = within(contents).getAllByRole("button").map(button => button.textContent);
  expect(entries).toEqual(["Overview", "The Problem", "Design Principle", "Architecture", "What I Built", "Measured Result", "Main Failure Mode", "Public Evidence Demo", "Boundaries"]);
  fireEvent.click(within(contents).getByRole("button", { name: "Measured Result" }));
  expect(scrolled).toHaveBeenCalledOnce();
  expect(scrolled.mock.contexts[0]).toBe(view.getByRole("heading", { name: "Measured Result" }));

  fireEvent.click(toggle(work));
  expect(toggle(work).getAttribute("aria-pressed")).toBe("false");
  expect(main(view).getAttribute("data-reading")).toBe("false");
  expect(within(work).queryByRole("navigation", { name: "Contents" })).toBeNull();
  fireEvent.click(toggle(work));
  expect(main(view).getAttribute("data-reading")).toBe("true");

  // Clicking beside the reading view returns it to the side panel, still on the case study.
  fireEvent.click(view.container.querySelector("main > div[aria-hidden='true']")!);
  expect(main(view).getAttribute("data-reading")).toBe("false");
  expect(window.location.search).toBe("?panel=work&project=evidencepatch");
});

it("lets About open wide, and Escape bring it back to the panel before closing it", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "01 About" }));
  const about = view.getByRole("complementary", { name: "01 / About" });
  expect(main(view).getAttribute("data-reading")).toBe("false");
  fireEvent.click(toggle(about));
  expect(main(view).getAttribute("data-reading")).toBe("true");
  expect(within(about).getAllByRole("button").map(button => button.textContent)).toEqual(expect.arrayContaining(["I did not start with computers", "Beyond engineering"]));
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(main(view).getAttribute("data-reading")).toBe("false");
  expect(window.location.search).toBe("?panel=about");
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(window.location.search).toBe("");
  // Opened again, About starts as the side panel.
  fireEvent.click(view.getByRole("button", { name: "01 About" }));
  expect(main(view).getAttribute("data-reading")).toBe("false");
});

it("offers the reading view only for the long reads", () => {
  const view = render(<PortfolioHub />);
  for (const name of ["02 Resume", "04 Favorites", "05 Research interest", "06 Writing", "07 Contact", "08 Leave a note"]) {
    fireEvent.click(view.getByRole("button", { name }));
    expect(view.queryByRole("button", { name: "Reading view" })).toBeNull();
  }
});

it.each([projectHref("searcheval-lab"), postHref("measure-search-changes")])("serves %s already in the reading view", href => {
  setTestUrl(href);
  const html = new DOMParser().parseFromString(renderToStaticMarkup(<PortfolioHub />), "text/html");
  expect(html.querySelector("main")!.getAttribute("data-reading")).toBe("true");
  expect(html.querySelector('aside[data-open="true"]')!.getAttribute("data-reading")).toBe("true");
});
