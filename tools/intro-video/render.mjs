// Renders the 70-second introduction video (public/videos/introduction/introduction.mp4).
// See README.md in this folder for setup. Usage:
//   node tools/intro-video/render.mjs [stills|video] [output-folder]
import { chromium } from "playwright";
import ffmpeg from "ffmpeg-static";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = process.env.REPO ?? fileURLToPath(new URL("../../", import.meta.url));
const HERE = join(REPO, "tools/intro-video");
const mode = process.argv[2] ?? "stills";
const OUT = process.argv[3] ?? join(tmpdir(), "intro-video");
mkdirSync(OUT, { recursive: true });

// The narration: by default the audio track of the current video, copied in unchanged.
// Set AUDIO to a new recording (any format ffmpeg reads) and update the captions to match.
const AUDIO = process.env.AUDIO ?? join(REPO, "public/videos/introduction/introduction.mp4");
const VTT = join(REPO, "public/videos/introduction/introduction.vtt");

// Files the page asks for, served from the repo.
const FILES = {
  "intro.html": [join(HERE, "intro.html"), "text/html"],
  "intro.js": [join(HERE, "intro.js"), "text/javascript"],
  "photo.png": [join(REPO, "public/images/about/omprakash-r-sahani.png"), "image/png"],
  "moon.jpg": [join(REPO, "public/images/moon/lroc-color-1k.jpg"), "image/jpeg"],
  "jbm.woff2": [join(REPO, "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"), "font/woff2"],
};

// Scene timing comes from the captions: each scene covers a fixed number of caption lines.
const sec = s => { const [h, m, x] = s.split(":"); return +h * 3600 + +m * 60 + +x; };
const cues = [...readFileSync(VTT, "utf8").matchAll(/(\d\d:\d\d:\d\d\.\d+) --> (\d\d:\d\d:\d\d\.\d+)/g)].map(m => [sec(m[1]), sec(m[2])]);
const perScene = [2, 2, 1, 1, 1, 2, 2, 2];
// ffmpeg prints the duration and exits with an error when given no output, so read stderr.
const probe = (() => { try { execFileSync(ffmpeg, ["-hide_banner", "-i", AUDIO], { stdio: "pipe" }); } catch (error) { return String(error.stderr); } })();
const [, h, m, s] = probe.match(/Duration: (\d+):(\d+):([\d.]+)/);
const total = +h * 3600 + +m * 60 + +s;
let k = 0;
const scenes = perScene.map(n => ({ cues: cues.slice(k, k += n) }));
scenes.forEach((scene, i) => { scene.start = i ? scenes[i - 1].cues.at(-1)[1] + 0.7 : 0; });
scenes.forEach((scene, i) => { scene.end = i < scenes.length - 1 ? scenes[i + 1].start : total; });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.route("http://intro.local/**", route => {
  const [file, type] = FILES[new URL(route.request().url()).pathname.slice(1)] ?? [];
  return file ? route.fulfill({ body: readFileSync(file), contentType: type }) : route.fulfill({ status: 404 });
});
await page.addInitScript(timing => { window.TIMING = timing; }, { total, scenes });
await page.goto("http://intro.local/intro.html");
await page.evaluate(async () => { await document.fonts.ready; await window.moonReady; });

if (mode === "stills") {
  // One frame late in each scene, plus two from the opening.
  const times = scenes.map(scene => +(scene.start + (scene.end - scene.start) * 0.8).toFixed(2)).concat([1.0, 2.2, 10.6]);
  for (const [i, t] of times.entries()) {
    await page.evaluate(t => window.render(t), t);
    await page.screenshot({ path: join(OUT, `still-${String(i).padStart(2, "0")}.png`) });
  }
  console.log(JSON.stringify({ total, starts: scenes.map(scene => +scene.start.toFixed(2)), stills: times, out: OUT }));
} else {
  const FPS = 25, frames = Math.ceil(total * FPS), file = join(OUT, "introduction.mp4");
  const encoder = spawn(ffmpeg, ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-i", AUDIO,
    "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p",
    ...(process.env.AUDIO ? ["-c:a", "aac", "-b:a", "64k", "-ac", "1"] : ["-c:a", "copy"]),
    "-movflags", "+faststart", "-shortest", file], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = 0; f < frames; f++) {
    await page.evaluate(t => window.render(t), f / FPS);
    const jpeg = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!encoder.stdin.write(jpeg)) await new Promise(resolve => encoder.stdin.once("drain", resolve));
  }
  encoder.stdin.end();
  await new Promise((resolve, reject) => encoder.on("close", code => code ? reject(new Error(`ffmpeg exited ${code}`)) : resolve()));
  // Poster: the opening scene complete, just before it fades.
  execFileSync(ffmpeg, ["-v", "error", "-y", "-ss", "10.6", "-i", file, "-frames:v", "1", "-quality", "82", join(OUT, "introduction-poster.webp")]);
  console.log(JSON.stringify({ frames, total, out: OUT }));
}
await browser.close();
