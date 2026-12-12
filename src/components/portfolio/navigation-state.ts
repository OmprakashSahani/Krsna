import { isProjectSlug, type ProjectSlug } from "@/data/project-details";
import { isPostSlug, type PostSlug } from "@/data/writing";
import { panelDefinitions, type PanelId } from "./sections";

export type PortfolioState = { section: PanelId | null; project: ProjectSlug | null; post: PostSlug | null };

// Sections that were renamed: an old link opens the section that replaced it (Favorites became Reading, December 2026).
const renamed: Record<string, PanelId> = { favorites: "reading" };

export function portfolioState(panel: unknown, project: unknown, post?: unknown): PortfolioState {
  const id = typeof panel === "string" && Object.hasOwn(renamed, panel) ? renamed[panel] : panel;
  const section = panelDefinitions.find(item => item.id === id)?.id ?? null;
  const slug = isProjectSlug(project) ? project : null;
  // A project-only deep link implies Work, and a post-only link implies Writing;
  // unrelated sections ignore stale projects and posts.
  if (slug && (!section || section === "work")) return { section: "work", project: slug, post: null };
  const postSlug = isPostSlug(post) ? post : null;
  if (postSlug && (!section || section === "writing")) return { section: "writing", project: null, post: postSlug };
  return { section, project: null, post: null };
}

export function sectionHref(section: PanelId | null) {
  return section ? `/?panel=${section}` : "/";
}
