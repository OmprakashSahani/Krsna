// @vitest-environment jsdom
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ProfileDrawer } from "./ProfileDrawer";
import { demos } from "@/data/demos";
import { projects } from "@/data/projects";

afterEach(cleanup);

// jsdom has no dialog.show(): open it by hand, as a browser would.
function openDrawer() {
  const view = render(<ProfileDrawer open onClose={() => {}} />);
  view.container.querySelector("dialog")!.setAttribute("open", "");
  return view;
}

it("opens with the paper first, marked as the drawer's one focus, and the transcript's coursework", () => {
  const view = openDrawer();
  expect(view.getByText(/available now/)).toBeTruthy();
  const experience = view.getByRole("region", { name: "Experience" });
  const entries = experience.querySelectorAll(":scope > ul > li");
  expect(entries[0].textContent).toContain("First research paper");
  expect(experience.querySelectorAll("li[data-focus]")).toHaveLength(1);
  expect(experience.textContent).toContain("idea suggested by Dream Machines (Zurich)");
  const coursework = view.getByRole("region", { name: "Education" }).textContent!;
  expect(coursework).toContain("Data Structures (A+)");
  expect(coursework).not.toContain("Algorithms (A+)");
});

it("ends with a contact row: email, GitHub and the résumé, and no LinkedIn", () => {
  const view = openDrawer();
  const contact = view.getByRole("link", { name: "hello@omprakashsahani.com" }).closest("p")!;
  expect(within(contact).getAllByRole("link").map(link => link.getAttribute("href"))).toEqual([
    "mailto:hello@omprakashsahani.com", "https://github.com/OmprakashSahani", "/documents/omprakash-sahani-resume.pdf",
  ]);
  expect(view.container.textContent).not.toMatch(/linkedin/i);
  fireEvent.click(view.getByRole("tab", { name: "Skills & hackathons" }));
  expect(view.getByRole("region", { name: "Hackathons" }).textContent).toContain("at 1.75× the Codex calls");
});

it("gives every Demos card the Current work description and one link order", () => {
  for (const demo of demos.filter(item => item.links.length)) {
    expect(demo.text).toBe(projects.find(project => project.title === demo.title)!.description);
    const labels = demo.links.map(link => link.label);
    expect(labels).toEqual(["Live demo", "Case study", "GitHub"].filter(label => labels.includes(label)));
  }
});
