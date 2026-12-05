// @vitest-environment jsdom
import { setTestUrl } from "@/test/portfolio-navigation";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PortfolioHub } from "./PortfolioHub";
import { TOUR_START_MS } from "./RecentWork";
import { resumePath } from "@/data/profile";

const wide = (matches: boolean) => vi.stubGlobal("matchMedia", () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
function storage(entries: Record<string, string> = {}) {
  const map = new Map(Object.entries(entries));
  vi.stubGlobal("localStorage", { getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => { map.set(key, value); } });
  return map;
}
// jsdom has no AnimationEvent, so React listens for the prefixed name there; browsers fire "animationend".
const runOut = (element: HTMLElement) => fireEvent(element, new Event(typeof AnimationEvent === "undefined" ? "webkitAnimationEnd" : "animationend", { bubbles: true }));
const card = (view: ReturnType<typeof render>) => view.container.querySelector<HTMLDialogElement>("#profile-card")!;
const countdown = (view: ReturnType<typeof render>) => card(view).querySelector<HTMLElement>('span[style*="animation-duration"]');

beforeEach(() => { setTestUrl("/"); wide(false); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

it("opens from the profile icon with the résumé's facts, and stays until closed", () => {
  const view = render(<PortfolioHub />);
  expect(card(view).hasAttribute("open")).toBe(false);
  expect(card(view).textContent).toBe("");
  fireEvent.click(view.getByRole("button", { name: "Profile at a glance" }));
  expect(card(view).hasAttribute("open")).toBe(true);
  const inside = within(card(view));
  for (const text of ["Now", "Proof", "Education", "Stack", "Sanjay Ghodawat University · 2020 – 2023 · CGPA 8.40/10, First Class with Distinction", "Dream Machines collaboration · Jul 2026 – now"])
    expect(inside.getByText(text)).toBeTruthy();
  expect(inside.getByRole("link", { name: "EvidencePatch" }).getAttribute("href")).toBe("/?panel=work&project=evidencepatch");
  // Opened on request, it has no countdown.
  expect(countdown(view)).toBeNull();
  fireEvent.click(inside.getByRole("button", { name: "Close profile" }));
  expect(card(view).hasAttribute("open")).toBe(false);
});

it("shows the résumé inside the card to read, and sends downloads to 02 Resume", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "Profile at a glance" }));
  fireEvent.click(within(card(view)).getByRole("button", { name: "View résumé" }));
  expect(card(view).querySelector("object")?.getAttribute("data")).toBe(`${resumePath}#toolbar=0&navpanes=0&view=FitH`);
  expect(card(view).querySelector("a[download]")).toBeNull();
  fireEvent.click(within(card(view)).getByRole("link", { name: "To download, open 02 Resume →" }));
  expect(card(view).hasAttribute("open")).toBe(false);
  expect(window.location.search).toBe("?panel=resume");
});

it("opens by itself once, on a first wide-screen visit, then closes and lets the project tour run", () => {
  vi.useFakeTimers();
  wide(true);
  const saved = storage();
  const view = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(1999); });
  expect(card(view).hasAttribute("open")).toBe(false);
  act(() => { vi.advanceTimersByTime(1); });
  expect(card(view).hasAttribute("open")).toBe(true);
  expect(saved.size).toBe(1);
  // The tour waits while the card is open.
  act(() => { vi.advanceTimersByTime(TOUR_START_MS * 2); });
  expect(view.container.querySelector('[role="tooltip"][data-visible="true"]')).toBeNull();
  // When its time runs out, it closes; then the tour starts.
  runOut(countdown(view)!);
  expect(card(view).hasAttribute("open")).toBe(false);
  act(() => { vi.advanceTimersByTime(TOUR_START_MS); });
  expect(view.container.querySelector('[role="tooltip"][data-visible="true"]')).not.toBeNull();
  view.unmount();

  // The next visit goes straight to the tour.
  const again = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(0); });
  act(() => { vi.advanceTimersByTime(TOUR_START_MS); });
  expect(card(again).hasAttribute("open")).toBe(false);
  expect(again.container.querySelector('[role="tooltip"][data-visible="true"]')).not.toBeNull();
});

it("holds open for someone reading with the keyboard", () => {
  vi.useFakeTimers();
  wide(true);
  storage();
  const view = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(2000); });
  expect(countdown(view)).not.toBeNull();
  fireEvent.keyDown(card(view), { key: "Tab" });
  expect(countdown(view)).toBeNull();
  expect(card(view).hasAttribute("open")).toBe(true);
});

it("doesn't open by itself on a phone, or on a project link", () => {
  vi.useFakeTimers();
  const saved = storage();
  const phone = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(5000); });
  expect(card(phone).hasAttribute("open")).toBe(false);
  phone.unmount();

  wide(true);
  setTestUrl("/?panel=work&project=evidencepatch");
  const project = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(5000); });
  expect(card(project).hasAttribute("open")).toBe(false);
  expect(saved.size).toBe(0);
});
