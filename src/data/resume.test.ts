import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";
import { resumePath } from "./profile";
import { resumePage } from "./resume";

const pub = (file: string) => path.join(process.cwd(), "public", file);

it("shows a picture made from the résumé PDF as it is now", () => {
  // Fails when the PDF is replaced: make the picture again with tools/resume-image (and update the text in resume.ts).
  expect(createHash("sha256").update(readFileSync(pub(resumePath))).digest("hex")).toBe(resumePage.pdfSha256);
  const picture = readFileSync(pub(resumePage.src));
  expect(picture.subarray(8, 12).toString()).toBe("WEBP");
  expect(existsSync(pub(resumePage.src))).toBe(true);
});
