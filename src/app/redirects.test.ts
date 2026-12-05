import { expect, it, vi } from "vitest";
import nextConfig from "../../next.config";
import { projectDetails, projectHref, type ProjectSlug } from "@/data/project-details";
import MissingPage from "./[...missing]/page";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`307:${url}`); },
  notFound: () => { throw new Error("404"); },
}));

// Next matches a source like "/projects/:slug(a|b)" against the path; enough of that to check every project.
async function follow(path: string) {
  for (const rule of await nextConfig.redirects!()) {
    const pattern = new RegExp("^" + rule.source.replace(/:(\w+)\(([^)]+)\)/g, "(?<$1>$2)") + "$");
    const match = path.match(pattern);
    if (match) return { to: rule.destination.replace(/:(\w+)/g, (_: string, name: string) => match.groups![name]), permanent: rule.permanent };
  }
  return null;
}

it("keeps the old addresses opening the right panel", async () => {
  await expect(follow("/about")).resolves.toEqual({ to: "/?panel=about", permanent: false });
  await expect(follow("/resume")).resolves.toEqual({ to: "/?panel=resume", permanent: false });
  await expect(follow("/projects")).resolves.toEqual({ to: "/?panel=work", permanent: true });
  // The retired Kṛṣṇa page.
  await expect(follow("/krishna")).resolves.toEqual({ to: "/", permanent: true });
});

it("redirects every project's old page to its panel", async () => {
  for (const slug of Object.keys(projectDetails) as ProjectSlug[])
    await expect(follow(`/projects/${slug}`)).resolves.toEqual({ to: projectHref(slug), permanent: true });
  await expect(follow("/projects/unknown")).resolves.toBeNull();
});

const missing = (path: string) => MissingPage({ params: Promise.resolve({ missing: path.split("/").filter(Boolean) }) });

it("sends any other page address to the home page", async () => {
  await expect(missing("/nope")).rejects.toThrow("307:/");
  await expect(missing("/some/old/page")).rejects.toThrow("307:/");
});

it("answers missing files and API calls with a 404, not the home page", async () => {
  // Browsers ask for /favicon.ico on every visit; the site has none.
  for (const path of ["/favicon.ico", "/apple-touch-icon.png", "/documents/old-resume.pdf", "/api/contacts", "/api"])
    await expect(missing(path)).rejects.toThrow("404");
});
