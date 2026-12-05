import { NextResponse, type NextRequest } from "next/server";
import { isProjectSlug, projectHref } from "@/data/project-details";

// Addresses from before the site became one page, kept so shared links (a résumé in an application,
// a project in a post) still open the right panel. The résumé and About panels may move, so theirs
// are temporary; the rest are permanent.
const OLD_ADDRESSES: Record<string, [string, 307 | 308]> = {
  "/about": ["/?panel=about", 307],
  "/resume": ["/?panel=resume", 307],
  "/projects": ["/?panel=work", 308],
  "/krishna": ["/", 308],
};
// The site's own parameters would contend with the panel the address opens; others (utm_source…) carry over.
const SITE_PARAMETERS = new Set(["panel", "project", "post"]);

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const slug = pathname.match(/^\/projects\/([^/]+)$/)?.[1];
  const [target, status] = OLD_ADDRESSES[pathname] ?? (isProjectSlug(slug) ? [projectHref(slug), 308] : []);
  if (!target) return; // An unknown project: the "not found" page.
  const url = new URL(target, request.url);
  for (const [key, value] of searchParams) if (!SITE_PARAMETERS.has(key)) url.searchParams.append(key, value);
  return NextResponse.redirect(url, status);
}

// Runs only for these addresses, never for the home page or its files.
export const config = { matcher: ["/about", "/resume", "/projects", "/projects/:slug", "/krishna"] };
