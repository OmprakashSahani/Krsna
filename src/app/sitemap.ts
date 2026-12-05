import type { MetadataRoute } from "next";
import { projectDetails, projectHref, type ProjectSlug } from "@/data/project-details";
import { postHref, postOrder, posts } from "@/data/writing";
import { siteUrl } from "@/data/site";

// The home page, each project's case study and each post, at the addresses their pages name as canonical.
// Next writes these into the XML as given, so the "&" in query strings is escaped here.
export default function sitemap(): MetadataRoute.Sitemap {
  return entries().map(entry => ({ ...entry, url: entry.url.replaceAll("&", "&amp;") }));
}

function entries(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    ...(Object.keys(projectDetails) as ProjectSlug[]).map(slug => ({ url: `${siteUrl}${projectHref(slug)}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...postOrder.map(slug => ({ url: `${siteUrl}${postHref(slug)}`, lastModified: posts[slug].date, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
