"use client";

import { useEffect, useRef } from "react";
import { projectDetails, projectHref } from "@/data/project-details";
import { projects } from "@/data/projects";
import { formatPostDate, postByline, posts, type PostSlug } from "@/data/writing";
import { ListenBar } from "@/components/narration/ListenBar";
import { postBodies } from "./posts";
import styles from "./post.module.css";

// Body only: the Writing panel's SidePanel owns the header, surface and scroll.
export function PostDetail({ post, onBack, onProject }: { post: PostSlug; onBack: () => void; onProject: (href: string) => void }) {
  const back = useRef<HTMLButtonElement>(null);
  const { title, description, date, minutes, project } = posts[post];
  const Body = postBodies[post];
  const repository = projects.find(item => item.slug === project)?.repository;

  useEffect(() => { back.current?.focus({ preventScroll: true }); }, [post]);

  return <article className={styles.post} aria-labelledby={`post-title-${post}`} data-post={post} data-narration-root>
    <button ref={back} className={styles.back} type="button" onClick={onBack} data-panel-autofocus>← WRITING</button>
    <p className={styles.meta} data-narration-skip><time dateTime={date}>{formatPostDate(date)}</time> · {minutes} min read · {postByline(post)}</p>
    <h3 id={`post-title-${post}`}>{title}</h3>
    <p className={styles.dek}>{description}</p>
    <ListenBar id={`post-${post}`} title={title} />
    <Body />
    {project && <p className={styles.source} data-narration-skip>
      <span>From the project</span>
      <a href={projectHref(project)} onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onProject(projectHref(project));
      }}>{projectDetails[project].title} case study ↗</a>
      {repository && <a href={repository} target="_blank" rel="noopener noreferrer" aria-label={`${projectDetails[project].title} — GitHub (opens in a new tab)`}>GitHub ↗</a>}
    </p>}
  </article>;
}
