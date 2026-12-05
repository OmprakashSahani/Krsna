// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import NotFound from "./not-found";
import HomePage from "./(portfolio)/page";

vi.mock("next/navigation", () => ({ permanentRedirect: (url: string) => { throw new Error(`308:${url}`); } }));

it("explains a missing page in the home page's design, with no header or footer, and links home", () => {
  const view = render(<NotFound />);
  expect(view.getByRole("heading", { level: 1 }).textContent).toBe("This page isn’t here.");
  expect(view.getByRole("link", { name: "← Back to the home page" }).getAttribute("href")).toBe("/");
  expect(view.container.querySelector("header, footer, nav")).toBeNull();
});

it("redirects retired /?panel=krishna links home unless a project is named", async () => {
  await expect(HomePage({ searchParams: Promise.resolve({ panel: "krishna" }) })).rejects.toThrow("308:/");
  // Otherwise the page renders: only its structured data (the layout holds the visible page).
  const structuredData = expect.objectContaining({ type: "script", props: expect.objectContaining({ type: "application/ld+json" }) });
  await expect(HomePage({ searchParams: Promise.resolve({ panel: "krishna", project: "searcheval-lab" }) })).resolves.toEqual(structuredData);
  await expect(HomePage({ searchParams: Promise.resolve({ panel: "about" }) })).resolves.toEqual(structuredData);
});
