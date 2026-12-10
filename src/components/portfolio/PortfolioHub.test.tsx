// @vitest-environment jsdom
import { setTestUrl } from "@/test/portfolio-navigation";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PortfolioHub } from "./PortfolioHub";
import { AboutFavoritesCarousel } from "@/components/AboutFavoritesCarousel";
import { aboutStories } from "@/data/about";
import { sections } from "./sections";
import { postHref, postOrder } from "@/data/writing";

beforeEach(() => { setTestUrl("/"); vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it.each(["invalid", "krishna", "__proto__", "about&panel=resume", "krishna&panel=krishna", "krishna&panel=about", "about&panel=krishna"])("ignores malformed or repeated panel values: %s", panel => {
  setTestUrl(`/?panel=${panel}`);
  const view = render(<PortfolioHub />);
  expect(view.queryByRole("complementary")).toBeNull();
  expect(view.container.querySelector("object, video")).toBeNull();
  expect(view.container.querySelector("main")?.getAttribute("data-panel")).toBe("closed");
});

it("includes panel content in the initial HTML without mounting heavyweight previews", () => {
  const document = new DOMParser().parseFromString(renderToStaticMarkup(<PortfolioHub />), "text/html");
  const content = document.body.textContent;
  for (const story of aboutStories) for (const paragraph of story.paragraphs) expect(content).toContain(paragraph.text);
  for (const text of ["Omprakash Sahani", "Technical skills", "Malleable Software", "Download résumé", "Open the PDF", "LeRobot State Atlas", "SearchEval Lab", "EvidencePatch", "ThermalShift AI", "ML Systems", "Generation and governance are different jobs", "Building", "Say hello", "The work, to watch or to try."])
    expect(content).toContain(text);
  expect(document.querySelector('a[download]')?.getAttribute("href")).toBe("/documents/omprakash-sahani-resume.pdf");
  expect(document.querySelector('a[href^="mailto:"]')?.getAttribute("href")).toBe("mailto:Omprakash.Sahani1206@gmail.com");
  expect(document.querySelector('a[aria-label="LeRobot State Atlas — View project"]')?.getAttribute("href")).toBe("/?panel=work&project=lerobot-state-atlas");
  expect(document.querySelector("object")).toBeNull();
  expect(document.querySelector("video")).toBeNull();

  const view = render(<PortfolioHub />);
  expect(view.container.querySelector("object, video")).toBeNull();
  fireEvent.click(view.getByRole("button", { name: "01 About" }));
  expect(view.container.querySelector("object, video")).toBeNull();
});

it("gives a project or post address only its own panel in the initial HTML, and the rest when opened", () => {
  // Otherwise every page carries the whole site's text, and search engines take it for a copy of the home page.
  const about = aboutStories[0].paragraphs[0].text;
  const research = "Things I want to understand more deeply.";
  for (const [address, own] of [["/?panel=work&project=evidencepatch", "EvidencePatch"], ["/?panel=writing&post=measure-search-changes", "A search change isn't better until it's measured"]]) {
    setTestUrl(address);
    const html = new DOMParser().parseFromString(renderToStaticMarkup(<PortfolioHub />), "text/html").body.textContent;
    expect(html).toContain(own);
    expect(html).not.toContain(about);
    // Nor any other panel's text, even one on the same side (Research shares Writing's).
    expect(html).not.toContain(research);
  }
  setTestUrl("/?panel=work&project=evidencepatch");
  const view = render(<PortfolioHub />);
  expect(view.container.textContent).not.toContain(about);
  fireEvent.click(view.getByRole("button", { name: "01 About" }));
  expect(view.container.textContent).toContain(about);
});

it("mounts the unchanged Work video on first visit and retains it across close/reopen", () => {
  const view = render(<PortfolioHub />);
  const open = () => fireEvent.click(view.getByRole("button", { name: "03 Current work" }));
  open();
  const video = view.getByLabelText("Gaussian Splat workspace reconstruction demo");
  expect(video.tagName).toBe("VIDEO");
  expect(video.getAttribute("src")).toBe("/videos/projects/lerobot-state-atlas/gaussian-splat-demo.mp4");
  expect(video.getAttribute("poster")).toBe("/images/projects/lerobot-workspace.jpg");
  expect(video.getAttribute("preload")).toBe("metadata");
  for (const attribute of ["controls", "playsinline"]) expect(video.hasAttribute(attribute)).toBe(true);
  for (const attribute of ["autoplay", "loop", "muted"]) expect(video.hasAttribute(attribute)).toBe(false);
  expect(view.container.querySelector("object")).toBeNull();
  const pause = vi.spyOn(video as HTMLVideoElement, "pause").mockImplementation(() => {});
  Object.defineProperty(video, "paused", { configurable: true, value: false });
  fireEvent.click(view.getByRole("button", { name: "Close current work" }));
  expect(pause).toHaveBeenCalledOnce();
  expect(view.container.querySelector("video")).toBe(video);
  open();
  expect(view.container.querySelector("video")).toBe(video);
  pause.mockRestore();
});

it("opens the résumé from RESUME in the icon row: the page beside the text, one Download, links inside the site", () => {
  const view = render(<PortfolioHub />);
  const row = view.getByRole("navigation", { name: "Résumé, profile and contact" });
  // RESUME first, then Profile ›, GitHub and Email.
  expect(Array.from(row.querySelectorAll("a, button"), item => (item.getAttribute("aria-label") ?? item.textContent)?.trim())).toEqual(["Resume", "Profile ›", "GitHub (opens in a new tab)", "Email"]);
  const trigger = within(row).getByRole("link", { name: "Resume" });
  expect(trigger.getAttribute("href")).toBe("/?panel=resume");
  fireEvent.click(trigger);
  expect(window.location.search).toBe("?panel=resume");
  expect(view.container.querySelector("main")!.getAttribute("data-panel")).toBe("card");
  const resume = view.getByRole("complementary", { name: "Resume" });
  const page = within(resume).getByRole("img", { name: "Omprakash Sahani’s résumé, page 1" });
  expect(page.closest("a")!.getAttribute("href")).toBe("/documents/omprakash-sahani-resume.pdf");
  const downloads = within(resume).getAllByRole("link").filter(link => link.hasAttribute("download"));
  expect(downloads.map(link => [link.textContent, link.getAttribute("href")])).toEqual([["Download résumé ↓", "/documents/omprakash-sahani-resume.pdf"]]);
  expect(within(resume).queryByRole("link", { name: /Open PDF/ })).toBeNull();
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(window.location.search).toBe("");
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(trigger);
  expect(within(resume).getByRole("link", { name: "ThermalShift AI — Live demo (opens in a new tab)" }).getAttribute("href")).toBe("https://thermalshift-ai.onrender.com/");
  fireEvent.click(within(resume).getByRole("link", { name: "EvidencePatch — Case study" }));
  expect(window.location.pathname + window.location.search).toBe("/?panel=work&project=evidencepatch");
});

it("includes the initially visited work previews in the initial HTML", () => {
  setTestUrl("/?panel=work");
  const html = new DOMParser().parseFromString(renderToStaticMarkup(<PortfolioHub />), "text/html");
  expect(html.querySelector("video")).not.toBeNull();
  const view = render(<PortfolioHub />);
  expect(view.container.querySelector("video")).not.toBeNull();
});

it("serves the résumé as a page in the initial HTML, with no PDF embed", () => {
  setTestUrl("/?panel=resume");
  const html = new DOMParser().parseFromString(renderToStaticMarkup(<PortfolioHub />), "text/html");
  const headings = Array.from(html.querySelectorAll("h4[id^='resume-']"), heading => heading.textContent);
  // The new résumé's order.
  expect(headings).toEqual(["Education", "Projects (May 2026 – present)", "Experience", "Technical skills", "Additional"]);
  expect(html.body.textContent).toContain("Validated it on a 100-episode, 47,455-frame pilot");
  expect(html.querySelector("object, video")).toBeNull();
});

it("starts with the name as the page heading, the title, the Moon, the section menu, and no modal", () => {
  const view = render(<PortfolioHub />);
  expect(view.getByRole("heading", { level: 1 }).textContent).toBe("Omprakash Sahani");
  // The title under the name (About says it too).
  expect(view.getAllByText("Software Engineer, ML Systems").some(element => !element.closest("aside"))).toBe(true);
  expect(view.getAllByRole("button", { name: "Play Omprakash’s introduction video" })[0].getAttribute("aria-haspopup")).toBe("dialog");
  expect(view.queryByRole("link", { name: /Kṛṣṇa — open/ })).toBeNull();
  expect(view.container.querySelector("video")).toBeNull();
  expect(view.queryByRole("complementary")).toBeNull();
  expect(view.queryByRole("dialog")).toBeNull();
  for (const section of sections) expect(view.getByRole("button", { name: `${section.index} ${section.label}` }).getAttribute("aria-expanded")).toBe("false");
  const pause = view.getByRole("button", { name: /Pause motion/ });
  fireEvent.click(pause);
  expect(pause.getAttribute("aria-pressed")).toBe("true");
});

it.each(sections)("opens $label on its assigned side and restores focus on Escape", (section) => {
  const view = render(<PortfolioHub />);
  {
    const trigger = view.getByRole("button", { name: `${section.index} ${section.label}` });
    fireEvent.click(trigger);
    expect(window.location.search).toBe(`?panel=${section.id}`);
    const panel = view.getByRole("complementary");
    expect(panel.getAttribute("data-side")).toBe(section.side);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(panel.contains(document.activeElement)).toBe(true);
    expect(view.getAllByRole("button").filter(button => button.getAttribute("aria-expanded") === "true")).toHaveLength(1);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(window.location.search).toBe("");
    expect(view.queryByRole("complementary")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  }
});

it("preserves the complete About narrative, PDF actions, and the Writing list", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "01 About" }));
  const about = view.getByRole("complementary");
  for (const story of aboutStories) for (const paragraph of story.paragraphs) expect(about.textContent).toContain(paragraph.text);
  expect(view.getByRole("img", { name: "Omprakash Sahani" }).getAttribute("src")).toContain("omprakash-r-sahani.png");
  fireEvent.click(view.getByRole("link", { name: "Resume" }));
  const download = view.getByRole("link", { name: /Download résumé/ });
  expect(download.getAttribute("href")).toBe("/documents/omprakash-sahani-resume.pdf");
  expect(download.hasAttribute("download")).toBe(true);
  // The spoken name is the visible text (WCAG 2.5.3), with no separate label.
  expect(view.getAllByRole("button", { name: /^0[1-8] / }).map(button => [button.getAttribute("aria-label"), button.textContent].join(""))).toEqual(["01 About", "02 Now", "03 Current work", "04 Favorites", "05 Research interest", "06 Writing", "07 Demos", "08 Leave a note"]);
  fireEvent.click(view.getByRole("button", { name: "06 Writing" }));
  expect(view.getByText("Notes on ML systems, evaluation, and what I learn while building.")).toBeTruthy();
  expect(view.getAllByRole("link", { name: / — Read$/ }).map(link => link.getAttribute("href"))).toEqual(postOrder.map(postHref));
});

it("makes only the covered mobile background inert, and restores it on close", () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  const view = render(<PortfolioHub />);
  const trigger = view.getByRole("button", { name: "02 Now" });
  const stage = trigger.closest("main")!.querySelector(":scope > div") as HTMLElement;
  fireEvent.click(trigger);
  expect(stage.inert).toBe(true);
  fireEvent.click(view.getByRole("button", { name: "Close now" }));
  expect(stage.inert).toBe(false);
  expect(document.activeElement).toBe(trigger);
});

it("makes all nine favorites and the original Vedabase links reachable manually", () => {
  const view = render(<AboutFavoritesCarousel />);
  const seen: string[] = [];
  for (let index = 0; index < 9; index++) {
    seen.push(view.getByRole("img").getAttribute("alt")!);
    if (index < 3) expect(view.getByRole("link").getAttribute("href")).toBe(["https://vedabase.io/en/library/kb/", "https://vedabase.io/en/library/sb/", "https://vedabase.io/en/library/bg/"][index]);
    fireEvent.click(view.getByRole("button", { name: "Next favorite" }));
  }
  expect(new Set(seen).size).toBe(9);
  expect(view.getByRole("img").getAttribute("alt")).toBe(seen[0]);
  fireEvent.click(view.getByRole("button", { name: "Previous favorite" }));
  expect(view.getByRole("img").getAttribute("alt")).toBe("Superman");
});

it("restarts Favorites at the first book after closing or switching panels", () => {
  const view = render(<PortfolioHub />);
  const open = () => fireEvent.click(view.getByRole("button", { name: "04 Favorites" }));
  open();
  fireEvent.click(view.getByRole("button", { name: "Next favorite" }));
  expect(view.getByRole("status").textContent).toMatch(/^02/);
  fireEvent.click(view.getByRole("button", { name: "Close favorites" }));
  open();
  expect(view.getByRole("status").textContent).toMatch(/^01/);
  fireEvent.click(view.getByRole("button", { name: "Previous favorite" }));
  fireEvent.click(view.getByRole("button", { name: "01 About" }));
  open();
  expect(view.getByRole("status").textContent).toMatch(/^01/);
  expect(view.getByRole("link", { name: /Kṛṣṇa: The Supreme Personality of Godhead/ }).getAttribute("href")).toBe("https://vedabase.io/en/library/kb/");
});

it("opens the introduction video from the Moon and closes it back to the Moon", () => {
  const view = render(<PortfolioHub />);
  const chakra = view.getByRole("button", { name: "Play Omprakash’s introduction video" });
  fireEvent.click(chakra);
  const dialog = view.container.querySelector("dialog#introduction-dialog")!;
  expect(dialog.hasAttribute("open")).toBe(true);
  const video = dialog.querySelector("video")!;
  expect(video.getAttribute("src")).toBe("/videos/introduction/introduction.mp4");
  expect(video.getAttribute("poster")).toBe("/images/introduction/introduction-poster.webp");
  expect(video.hasAttribute("controls")).toBe(true);
  const track = video.querySelector("track")!;
  expect(track.getAttribute("kind")).toBe("captions");
  expect(track.getAttribute("src")).toBe("/videos/introduction/introduction.vtt");
  // Video only: no title, note or transcript around it.
  expect(dialog.querySelectorAll("h2, p, details")).toHaveLength(0);
  expect(dialog.getAttribute("aria-label")).toBe("Omprakash Sahani’s introduction video");

  fireEvent.click(view.getByRole("button", { name: "Close introduction" }));
  // jsdom may not implement HTMLDialogElement.close(); fire the event the browser would.
  if (dialog.hasAttribute("open")) { dialog.removeAttribute("open"); fireEvent(dialog, new Event("close")); }
  expect(view.container.querySelector("dialog video")).toBeNull();
  expect(document.activeElement).toBe(chakra);
});

it("keeps the introduction open when a drag on the video ends on the backdrop", () => {
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "Play Omprakash’s introduction video" }));
  const dialog = view.container.querySelector("dialog#introduction-dialog")!;
  fireEvent.pointerDown(dialog.querySelector("video")!);
  fireEvent.click(dialog);
  expect(dialog.hasAttribute("open")).toBe(true);
  // A press that starts and ends on the backdrop still closes it.
  fireEvent.pointerDown(dialog);
  fireEvent.click(dialog);
  if (dialog.hasAttribute("open")) { dialog.removeAttribute("open"); fireEvent(dialog, new Event("close")); }
  expect(view.container.querySelector("dialog video")).toBeNull();
});

it("closes the introduction with Escape where native modal dialogs are missing", () => {
  setTestUrl("/?panel=about");
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "Play Omprakash’s introduction video" }));
  const dialog = view.container.querySelector("dialog#introduction-dialog")! as HTMLDialogElement;
  if (typeof dialog.showModal === "function") return; // native dialogs handle Escape themselves
  expect(document.activeElement).toBe(view.getByRole("button", { name: "Close introduction" }));
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(dialog.hasAttribute("open")).toBe(false);
  expect(window.location.search).toBe("?panel=about");
});

it("keeps the column's summary to the one 'I like building…' sentence", () => {
  const view = render(<PortfolioHub />);
  const summary = view.getByText("I like building something, measuring it, finding where it breaks, and making it better.");
  expect(summary.closest("aside")).toBeNull();
  expect(view.queryAllByText(/^I work on machine learning systems/).filter(element => !element.closest("aside"))).toHaveLength(0);
});

it("downloads the Favorites images only once Favorites has been opened", () => {
  const view = render(<PortfolioHub />);
  const images = () => Array.from(view.container.querySelectorAll("img"), image => image.getAttribute("src") ?? "");
  expect(images().some(src => src.includes("book-cover"))).toBe(false);
  fireEvent.click(view.getByRole("button", { name: "04 Favorites" }));
  expect(images().some(src => src.includes("krsna-book-cover"))).toBe(true);
});

it("shows a still Moon when WebGL is unavailable, inside the introduction button", () => {
  const view = render(<PortfolioHub />);
  const moonButton = view.getByRole("button", { name: "Play Omprakash’s introduction video" });
  const still = moonButton.querySelector("img");
  expect(still?.getAttribute("src")).toContain("moon-still.png");
  expect(still?.getAttribute("alt")).toBe("");
  expect(moonButton.querySelector("[data-live]")?.getAttribute("data-live")).toBe("false");
});

it("lets Escape close the introduction without closing an open panel behind it", () => {
  setTestUrl("/?panel=about");
  const view = render(<PortfolioHub />);
  fireEvent.click(view.getByRole("button", { name: "Play Omprakash’s introduction video" }));
  fireEvent.keyDown(document, { key: "Escape" });
  expect(window.location.search).toBe("?panel=about");
});
