import { formatPostDate, postHref, postOrder, posts, type PostSlug } from "@/data/writing";
import { projectDetails } from "@/data/project-details";
import { PostDetail } from "@/components/writing/PostDetail";
import styles from "./panels.module.css";

export function WritingPanel({ post: selectedPost, onPost, onBack, onNavigate }: {
  post: PostSlug | null;
  onPost: (slug: PostSlug) => void;
  onBack: () => void;
  onNavigate: (href: string) => void;
}) {
  return <>
    <div hidden={Boolean(selectedPost)}>
      <p className={styles.intro}>Notes on robot-learning data, ML systems and evaluation, and what I learn while building.</p>
      <div className={styles.cardGrid}>
      {postOrder.map(slug => {
        const { title, description, date, minutes, kind, project } = posts[slug];
        return <article key={slug} className={styles.project}>
          <p className={styles.annotation}><time dateTime={date}>{formatPostDate(date)}</time> · {minutes} min read
            {/* The paper's tag is purple, like the Research and Now cards: purple marks the main work. */}
            {kind && <> · <span className={kind === "Research" ? styles.researchTag : undefined}>{kind}</span></>}
            {project && <> · {projectDetails[project].title}</>}</p>
          <h3>{title}</h3><p>{description}</p>
          <div className={styles.projectLinks}>
            <a id={`post-view-${slug}`} href={postHref(slug)} aria-label={`${title} — Read`} onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              onPost(slug);
            }}>Read →</a>
          </div>
        </article>;
      })}
      </div>
    </div>
    {selectedPost && <PostDetail post={selectedPost} onBack={onBack} onProject={onNavigate} />}
  </>;
}
