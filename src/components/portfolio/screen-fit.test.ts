// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { FIT_SCRIPT, currentFit, fitScale } from "./screen-fit";

describe("fitScale", () => {
  it("leaves the design window, and windows within 1.5% of it, unscaled", () => {
    expect(fitScale(1530, 724)).toBe(1);
    expect(fitScale(1536, 730)).toBe(1);
    expect(fitScale(1440, 789)).toBe(1);
  });

  it("scales by the geometric mean of the width and height ratios", () => {
    expect(fitScale(1920, 1080)).toBeCloseTo(Math.sqrt((1920 / 1530) * (1080 / 724)), 4);
    expect(fitScale(1280, 720)).toBeCloseTo(0.9121, 4);
  });

  it("never fits a window narrower than 1200px", () => {
    expect(1180 / fitScale(1180, 820)).toBeGreaterThanOrEqual(1200 - 0.5);
    expect(1133 / fitScale(1133, 744)).toBeGreaterThanOrEqual(1200 - 0.5);
  });

  it("keeps the same scale when the browser zooms, so zooming still enlarges the page", () => {
    // At 110% zoom a 2560 × 1305 window reports about 2327 × 1186.
    expect(fitScale(2560 / 1.1, 1305 / 1.1, 1.1)).toBeCloseTo(fitScale(2560, 1305), 4);
  });

  it("still keeps the fitted window 1200px wide when zooming would make it narrower", () => {
    // At 125% zoom a 1920 × 1080 screen reports 1536 × 864: the scale stops at 1536 / 1200.
    expect(fitScale(1536, 864, 1.25)).toBe(1.28);
  });
});

describe("FIT_SCRIPT", () => {
  afterEach(() => {
    document.getElementById("screen-fit")?.remove();
    document.documentElement.removeAttribute("style");
    vi.unstubAllGlobals();
  });

  const run = (width: number, height: number, sideBySide: boolean) => {
    vi.stubGlobal("innerWidth", width);
    vi.stubGlobal("innerHeight", height);
    vi.stubGlobal("matchMedia", () => ({ matches: sideBySide }));
    new Function(FIT_SCRIPT)();
    return document.getElementById("screen-fit")?.textContent ?? null;
  };

  it("writes the same scale as fitScale on two-column screens", () => {
    const scale = fitScale(1920, 1080);
    expect(run(1920, 1080, true)).toBe(`:root{--fit:${scale};--fit-transform:scale(${scale});--fit-position:fixed}`);
  });

  it("writes nothing on the design window or on stacked layouts", () => {
    expect(run(1530, 724, true)).toBe("");
    document.getElementById("screen-fit")?.remove();
    expect(run(820, 1180, false)).toBe("");
  });
});

describe("currentFit", () => {
  it("is 1 where nothing is scaled", () => {
    expect(currentFit()).toBe(1);
  });

  it("reads --fit from the page", () => {
    document.documentElement.style.setProperty("--fit", "1.3682");
    expect(currentFit()).toBeCloseTo(1.3682, 4);
    document.documentElement.style.removeProperty("--fit");
  });
});
