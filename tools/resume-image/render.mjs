// Renders page 1 of the résumé PDF to public/images/resume/omprakash-sahani-resume.webp with pdf.js in headless
// Chromium, and prints the PDF's SHA-256 for resumePage.pdfSha256 in src/data/resume.ts. See README.md.
import { chromium } from "playwright";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const root = path.resolve(import.meta.dirname, "../..");
const pdf = path.join(root, "public/documents/omprakash-sahani-resume.pdf");
const out = path.join(root, "public/images/resume/omprakash-sahani-resume.webp");
const build = path.dirname(createRequire(import.meta.url).resolve("pdfjs-dist/build/pdf.min.mjs"));
const files = { "/doc.pdf": [pdf, "application/pdf"], "/pdf.mjs": [path.join(build, "pdf.min.mjs"), "text/javascript"], "/worker.mjs": [path.join(build, "pdf.worker.min.mjs"), "text/javascript"] };

const browser = await chromium.launch();
const page = await browser.newPage();
await page.route("http://render.test/**", route => {
  const file = files[new URL(route.request().url()).pathname];
  return file ? route.fulfill({ body: readFileSync(file[0]), contentType: file[1] }) : route.fulfill({ body: "<html></html>", contentType: "text/html" });
});
await page.goto("http://render.test/");
const [width, height, data] = await page.evaluate(async () => {
  const pdfjs = await import("/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/worker.mjs";
  const first = await (await pdfjs.getDocument("/doc.pdf").promise).getPage(1);
  const viewport = first.getViewport({ scale: 1400 / first.getViewport({ scale: 1 }).width });
  const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(viewport.width), height: Math.round(viewport.height) });
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  await first.render({ canvasContext: context, viewport }).promise;
  return [canvas.width, canvas.height, canvas.toDataURL("image/webp", .9)];
});
await browser.close();
writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
console.log(`${path.relative(root, out)}: ${width} × ${height}`);
console.log(`pdfSha256: ${createHash("sha256").update(readFileSync(pdf)).digest("hex")}`);
