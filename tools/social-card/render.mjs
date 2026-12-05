// Renders the link-preview card shown when the site is shared (src/app/opengraph-image.png).
// Setup as for the intro video (tools/intro-video/README.md): npm i --no-save playwright, then
//   node tools/social-card/render.mjs
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = process.env.REPO ?? fileURLToPath(new URL("../../", import.meta.url));
const FILES = {
  "card.html": [join(REPO, "tools/social-card/card.html"), "text/html"],
  "moon.png": [join(REPO, "public/images/moon/moon-still.png"), "image/png"],
  "photo.png": [join(REPO, "public/images/about/omprakash-r-sahani.png"), "image/png"],
  "jbm.woff2": [join(REPO, "node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"), "font/woff2"],
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.route("http://card.local/**", route => {
  const [file, type] = FILES[new URL(route.request().url()).pathname.slice(1)] ?? [];
  return file ? route.fulfill({ body: readFileSync(file), contentType: type }) : route.fulfill({ status: 404 });
});
await page.goto("http://card.local/card.html");
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(image => image.decode())); });
const out = process.argv[2] ?? join(REPO, "src/app/opengraph-image.png");
await page.screenshot({ path: out });
await browser.close();
console.log(out);
