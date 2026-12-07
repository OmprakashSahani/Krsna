// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ListenBar } from "./ListenBar";

vi.mock("@/data/narration", () => ({
  recording: (id: string) => id === "about" || id === "post-measure-search-changes"
    ? { src: `/audio/narration/${id}.mp3`, duration: 95, hash: "x", starts: [0, 3, 7] }
    : undefined,
}));

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, "paused", { value: false, configurable: true });
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, "paused", { value: true, configurable: true });
    this.dispatchEvent(new Event("pause"));
  });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function read(id: "about" | "post-measure-search-changes" = "about") {
  return <div data-narration-root>
    <h3>Title</h3>
    <ListenBar id={id} title="About" />
    <p>First paragraph.</p>
    <p>Second paragraph.</p>
  </div>;
}

function at(audio: HTMLAudioElement, seconds: number) {
  Object.defineProperty(audio, "currentTime", { value: seconds, configurable: true, writable: true });
  fireEvent.timeUpdate(audio);
}

it("renders nothing for a page without a recording", () => {
  const view = render(<ListenBar id="project-evidencepatch" title="EvidencePatch" />);
  expect(view.container.innerHTML).toBe("");
});

it("plays the reading, shows the time, and lights the paragraph being read", () => {
  const view = render(read());
  expect(view.getByText("Listen · 2 min")).toBeTruthy();
  expect(view.getByText("AI voice")).toBeTruthy();
  const audio = view.container.querySelector("audio")!;
  expect(audio.getAttribute("preload")).toBe("none");
  fireEvent.click(view.getByRole("button", { name: "Listen to About" }));
  expect(view.getByRole("button", { name: "Pause About" })).toBeTruthy();

  at(audio, 4);
  const lit = view.container.querySelectorAll("[data-narrating]");
  expect(Array.from(lit, element => element.textContent)).toEqual(["First paragraph."]);
  expect(view.getByText("0:04")).toBeTruthy();
  at(audio, 8);
  expect(view.container.querySelector("[data-narrating]")!.textContent).toBe("Second paragraph.");

  fireEvent.click(view.getByRole("button", { name: "Playback speed 1×, change" }));
  expect(audio.playbackRate).toBe(1.25);
  fireEvent.ended(audio);
  expect(view.container.querySelector("[data-narrating]")).toBeNull();
});

it("seeks with the slider, and stops when another reading starts", () => {
  const view = render(<>{read()}{read("post-measure-search-changes")}</>);
  const [first, second] = view.container.querySelectorAll("audio");
  fireEvent.change(view.getAllByRole("slider")[0], { target: { value: "3" } });
  expect(first.currentTime).toBe(3);
  expect(view.container.querySelector("[data-narrating]")!.textContent).toBe("First paragraph.");
  fireEvent.click(view.getAllByRole("button", { name: "Listen to About" })[0]);
  expect(first.paused).toBe(false);
  act(() => { fireEvent.click(view.getAllByRole("button", { name: "Listen to About" })[0]); });
  expect(first.paused).toBe(true);
  expect(second.paused).toBe(false);
});
