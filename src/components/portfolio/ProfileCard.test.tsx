// @vitest-environment jsdom
import { setTestUrl } from "@/test/portfolio-navigation";
import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PortfolioHub } from "./PortfolioHub";
import { TOUR_START_MS } from "./RecentWork";
import { resumePath } from "@/data/profile";

const wide = (matches: boolean) => vi.stubGlobal("matchMedia", () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
const fakeStorage = (map: Map<string, string>) => ({ getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => { map.set(key, value); } });
// What the browser keeps between visits. A new visit starts after more than 30 minutes away.
function storage() {
  const saved = new Map<string, string>();
  vi.stubGlobal("localStorage", fakeStorage(saved));
  const newVisit = () => vi.setSystemTime(Date.now() + 31 * 60 * 1000);
  return { saved, newVisit };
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
  for (const text of ["Now", "Proof", "Education", "Hackathons", "Skills", "OpenAI Build Week 2026", "micro1 Frontier Engineering Challenge 2026",
    "Based in Kolhapur, Maharashtra, India · open to remote work and relocation · full-time, research and contract roles", "Sanjay Ghodawat University · 2020 – 2023 · CGPA 8.40/10, First Class with Distinction", "Dream Machines collaboration · Jul 2026 – now"])
    expect(inside.getByText(text)).toBeTruthy();
  expect(inside.getByRole("link", { name: "EvidencePatch" }).getAttribute("href")).toBe("/?panel=work&project=evidencepatch");
  // Opened on request, it has no countdown.
  expect(countdown(view)).toBeNull();
  fireEvent.click(inside.getByRole("button", { name: "Close profile" }));
  expect(card(view).hasAttribute("open")).toBe(false);
  // Its icon glows briefly, so visitors see where it went.
  expect(view.getByRole("button", { name: "Profile at a glance" }).dataset.hint).toBe("true");
});

it("links the LeRobot collaboration and each hackathon project to its live demo or repository", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "Profile at a glance" }));
  const inside = within(card(view));
  const href = (name: RegExp) => inside.getByRole("link", { name }).getAttribute("href");
  expect(href(/^Open-source collaborator · LeRobot State Atlas/)).toBe("https://lerobot-state-atlas.vercel.app");
  expect(href(/^Codex Benchmark Guardian/)).toBe("https://codex-benchmark-guardian.vercel.app");
  // Proof cites the repository; Hackathons, the live demo.
  expect(inside.getAllByRole("link", { name: /^ThermalShift AI/ }).map(link => link.getAttribute("href")))
    .toEqual(["https://github.com/OmprakashSahani/thermalshift-ai", "https://thermalshift-ai.onrender.com/"]);
  expect(inside.getAllByRole("link", { name: /^EvidencePatch/ }).map(link => link.getAttribute("href")))
    .toEqual(["/?panel=work&project=evidencepatch", "https://github.com/OmprakashSahani/evidencepatch"]);
  expect(card(view).textContent).not.toMatch(/submitted|2023 – 2024/);
});

it("leads to the notes in 06 Writing", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "Profile at a glance" }));
  fireEvent.click(within(card(view)).getByRole("link", { name: "Read the notes" }));
  expect(card(view).hasAttribute("open")).toBe(false);
  expect(window.location.search).toBe("?panel=writing");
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

it("opens by itself on the first two visits, then closes and lets the project tour run", () => {
  vi.useFakeTimers();
  wide(true);
  const { saved, newVisit } = storage();
  const view = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(1999); });
  expect(card(view).hasAttribute("open")).toBe(false);
  act(() => { vi.advanceTimersByTime(1); });
  expect(card(view).hasAttribute("open")).toBe(true);
  expect(saved.get("profile-card-shows")).toBe("1");
  // The tour waits while the card is open.
  act(() => { vi.advanceTimersByTime(TOUR_START_MS * 2); });
  expect(view.container.querySelector('[role="tooltip"][data-visible="true"]')).toBeNull();
  // When its time runs out, it closes; then the tour starts.
  runOut(countdown(view)!);
  expect(card(view).hasAttribute("open")).toBe(false);
  act(() => { vi.advanceTimersByTime(TOUR_START_MS); });
  expect(view.container.querySelector('[role="tooltip"][data-visible="true"]')).not.toBeNull();
  view.unmount();

  const visit = () => {
    const page = render(<PortfolioHub />);
    act(() => { vi.advanceTimersByTime(0); });
    act(() => { vi.advanceTimersByTime(2000); });
    const opened = card(page).hasAttribute("open");
    page.unmount();
    return opened;
  };
  // Reloading or a second tab within the same visit doesn't show it again, even 25 minutes later.
  expect(visit()).toBe(false);
  vi.setSystemTime(Date.now() + 25 * 60 * 1000);
  expect(visit()).toBe(false);
  // The second visit shows it; the third goes straight to the tour.
  newVisit();
  expect(visit()).toBe(true);
  expect(saved.get("profile-card-shows")).toBe("2");
  newVisit();
  expect(visit()).toBe(false);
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
  const { saved } = storage();
  const phone = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(5000); });
  expect(card(phone).hasAttribute("open")).toBe(false);
  phone.unmount();

  wide(true);
  setTestUrl("/?panel=work&project=evidencepatch");
  const project = render(<PortfolioHub />);
  act(() => { vi.advanceTimersByTime(5000); });
  expect(card(project).hasAttribute("open")).toBe(false);
  expect(saved.has("profile-card-shows")).toBe(false);
});

it("closes completely when it sends a visitor to 02 Resume from the résumé view", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "Profile at a glance" }));
  fireEvent.click(within(card(view)).getByRole("button", { name: "View résumé" }));
  expect(card(view).dataset.view).toBe("resume");
  fireEvent.click(within(card(view)).getByRole("link", { name: "To download, open 02 Resume →" }));
  // No leftover résumé layout on the closed card (it once kept the empty glass box on screen).
  expect(card(view).hasAttribute("open")).toBe(false);
  expect(card(view).dataset.view).toBe("profile");
});
