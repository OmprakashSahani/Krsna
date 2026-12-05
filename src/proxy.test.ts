import { NextRequest } from "next/server";
import { expect, it } from "vitest";
import { config, proxy } from "./proxy";
import { projectDetails, projectHref, type ProjectSlug } from "@/data/project-details";

const SITE = "https://omprakash-sahani.vercel.app";
function visit(address: string) {
  const response = proxy(new NextRequest(SITE + address));
  return response && { status: response.status, to: response.headers.get("location")!.replace(SITE, "") };
}

it("keeps the old addresses opening the right panel", () => {
  expect(visit("/about")).toEqual({ status: 307, to: "/?panel=about" });
  expect(visit("/resume")).toEqual({ status: 307, to: "/?panel=resume" });
  expect(visit("/projects")).toEqual({ status: 308, to: "/?panel=work" });
  // The retired Kṛṣṇa page.
  expect(visit("/krishna")).toEqual({ status: 308, to: "/" });
});

it("sends every project's old page to its panel, and leaves unknown ones to the 'not found' page", () => {
  for (const slug of Object.keys(projectDetails) as ProjectSlug[])
    expect(visit(`/projects/${slug}`)).toEqual({ status: 308, to: projectHref(slug) });
  expect(visit("/projects/unknown")).toBeUndefined();
  expect(visit("/projects/__proto__")).toBeUndefined();
});

it("carries tracking parameters over, but not the site's own, which would contend with the panel", () => {
  expect(visit("/resume?utm_source=linkedin")).toEqual({ status: 307, to: "/?panel=resume&utm_source=linkedin" });
  expect(visit("/resume?panel=about&post=x&ref=cv")).toEqual({ status: 307, to: "/?panel=resume&ref=cv" });
  expect(visit("/projects/evidencepatch?project=searcheval-lab")).toEqual({ status: 308, to: projectHref("evidencepatch") });
});

it("runs only for the old addresses", () => {
  expect(config.matcher).toEqual(["/about", "/resume", "/projects", "/projects/:slug", "/krishna"]);
});
