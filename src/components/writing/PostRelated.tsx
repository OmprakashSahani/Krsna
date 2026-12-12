import { projectDetails, projectHref } from "@/data/project-details";
import { posts, type PostSlug } from "@/data/writing";
import { sectionHref } from "@/components/portfolio/navigation-state";

function follow(event: React.MouseEvent, action: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  action();
}

// "Related" in a post's right-hand column: the project it comes from (a post without one is reading notes for a
// research question, so it leads to Research interest), then Leave a note.
export function PostRelated({ post, onNavigate, onNote }: { post: PostSlug; onNavigate: (href: string) => void; onNote: () => void }) {
  const { project } = posts[post];
  const [label, href] = project ? [projectDetails[project].title, projectHref(project)] : ["Research interest", sectionHref("research")];
  return <>
    <a href={href} onClick={event => follow(event, () => onNavigate(href))}>{label} →</a>
    <a href={sectionHref("note")} onClick={event => follow(event, onNote)}>Leave a note →</a>
  </>;
}
