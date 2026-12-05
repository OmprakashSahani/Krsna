// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import NotFound from "./not-found";

it("explains a missing page and links home", () => {
  const view = render(<NotFound />);
  expect(view.getByRole("heading", { level: 1 }).textContent).toBe("This page isn't here.");
  expect(view.getByRole("link", { name: "← Back to the home page" }).getAttribute("href")).toBe("/");
});
