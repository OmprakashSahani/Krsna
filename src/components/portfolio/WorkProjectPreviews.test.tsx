// @vitest-environment jsdom
import { setTestUrl } from "@/test/portfolio-navigation";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioHub } from "./PortfolioHub";

beforeEach(() => {
  setTestUrl("/");
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Current Work project previews", () => {
  it("renders Codex Benchmark Guardian with its recorded demo and live app", () => {
    const view = render(<PortfolioHub />);

    fireEvent.click(view.getByRole("button", { name: "03 Current work" }));

    expect(within(view.getByRole("complementary")).getByRole("heading", { name: "Codex Benchmark Guardian" })).toBeTruthy();

    const video = view.getByLabelText(
      "Codex Benchmark Guardian OpenAI Build Week demo",
    );
    expect(video.getAttribute("src")).toBe(
      "/videos/projects/codex-benchmark-guardian/demo.mp4",
    );
    expect(video.getAttribute("poster")).toBe(
      "/images/projects/codex-benchmark-guardian-demo.webp",
    );

    expect(
      view.getByRole("link", {
        name: "Codex Benchmark Guardian — Live demo (opens in a new tab)",
      }).getAttribute("href"),
    ).toBe("https://codex-benchmark-guardian.vercel.app");

    expect(
      view.getByRole("link", {
        name: "Codex Benchmark Guardian — GitHub (opens in a new tab)",
      }).getAttribute("href"),
    ).toBe("https://github.com/OmprakashSahani/codex-benchmark-guardian");
  });

  it("renders ThermalShift AI with its live-demo picture and live app", () => {
    const view = render(<PortfolioHub />);

    fireEvent.click(view.getByRole("button", { name: "03 Current work" }));

    // Demos (also on the left) lists it too, in its hidden slot.
    expect(within(view.getByRole("complementary", { name: "03 / Current work" })).getAllByText("ThermalShift AI").filter(heading => !heading.closest("[hidden]"))).toHaveLength(1);

    expect(
      view.getByRole("link", {
        name: "ThermalShift AI live demo (opens in a new tab)",
      }).getAttribute("href"),
    ).toBe("https://thermalshift-ai.onrender.com/");

    expect(
      view.getByRole("img", {
        name: "The ThermalShift AI live demo: historical evidence for thermal-aware GPU scheduling",
      }),
    ).toBeTruthy();

    expect(
      view.getByRole("link", {
        name: "ThermalShift AI — Live demo (opens in a new tab)",
      }).getAttribute("href"),
    ).toBe("https://thermalshift-ai.onrender.com/");
  });

  it("marks State Atlas as the current focus and shows EvidencePatch's demo result", () => {
    const view = render(<PortfolioHub />);
    fireEvent.click(view.getByRole("button", { name: "03 Current work" }));
    const work = view.getByRole("complementary", { name: "03 / Current work" });

    // Only State Atlas carries the purple label.
    expect([...work.querySelectorAll("article p")].filter(line => line.textContent === "Current focus · Paper in progress")).toHaveLength(1);
    expect(within(work).getByRole("link", { name: "EvidencePatch public MCP demo (opens in a new tab)" }).getAttribute("href"))
      .toBe("https://github.com/OmprakashSahani/evidencepatch/blob/main/docs/public_mcp_demo.md");
    for (const title of ["LeRobot State Atlas", "SearchEval Lab", "EvidencePatch", "Codex Benchmark Guardian", "ThermalShift AI"]) {
      expect(within(work).getByRole("link", { name: `${title} — View project` }).textContent).toBe("View project →");
    }
  });
});
