"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { projectDetails, projectHref, type ProjectSlug } from "@/data/project-details";
import { postHref, posts, type PostSlug } from "@/data/writing";
import { availability, siteDescription, siteTitle } from "@/data/site";
import { portfolioState, sectionHref } from "./navigation-state";
import { CentralSystem } from "./CentralSystem";
import { HubNavigation } from "./HubNavigation";
import { SidePanel } from "./SidePanel";
import { AboutPanel } from "./AboutPanel";
import { ResumePanel } from "./ResumePanel";
import { WorkPanel } from "./WorkPanel";
import { FavoritesPanel } from "./FavoritesPanel";
import { ResearchPanel } from "./ResearchPanel";
import { WritingPanel } from "./WritingPanel";
import { ContactPanel } from "./ContactPanel";
import { NotePanel, type NotePanelHandle } from "./NotePanel";
import { IntroductionDialog } from "./IntroductionDialog";
import { panelDefinitions, type PanelId, type SectionId } from "./sections";
import styles from "./portfolio.module.css";

// Projects with their own pages, named on the home page with what each one shows, so the evidence is one click away.
// Each line restates its case study; EvidencePatch's result is on 12 synthetic cases.
const recentProjects: { slug: ProjectSlug; line: string }[] = [
  { slug: "evidencepatch", line: "Governed AI code changes: 12/12 synthetic cases verified." },
  { slug: "searcheval-lab", line: "Catches ranking and latency regressions." },
  { slug: "lerobot-state-atlas", line: "Maps where robot demonstrations reach." },
];

function setMetaContent(selector: string, content: string) {
  document.head.querySelector<HTMLMetaElement>(selector)?.setAttribute("content", content);
}

function syncPortfolioMetadata(project: ProjectSlug | null, post: PostSlug | null) {
  const details = project ? projectDetails[project] : post ? posts[post] : null;
  const title = details ? `${details.title} — Omprakash Sahani` : siteTitle;
  const description = details?.description ?? siteDescription;

  document.title = title;

  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  setMetaContent('meta[property="og:site_name"]', "Omprakash Sahani");
  setMetaContent('meta[property="og:type"]', post ? "article" : "website");
  setMetaContent('meta[name="twitter:card"]', "summary_large_image");
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', description);

  const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) {
    const current = new URL(canonical.href);
    const origin = `${current.protocol}//${current.host}`;
    canonical.href = new URL(project ? projectHref(project) : post ? postHref(post) : "/", origin).href;
  }
}

export function PortfolioHub() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const panelParams = searchParams.getAll("panel");
  const projectParams = searchParams.getAll("project");
  const postParams = searchParams.getAll("post");
  const { section: active, project, post } = portfolioState(
    panelParams.length === 1 ? panelParams[0] : undefined,
    projectParams.length === 1 ? projectParams[0] : undefined,
    postParams.length === 1 ? postParams[0] : undefined,
  );
  const initialSide = active ? panelDefinitions.find(item => item.id === active)!.side : null;
  const [visited, setVisited] = useState<PanelId[]>(() => active ? [active] : []);
  const [lastSection, setLastSection] = useState<PanelId>(active ?? "about");
  const [lastOnSide, setLastOnSide] = useState({
    left: initialSide === "left" && active ? active : "about",
    right: initialSide === "right" && active ? active : "favorites",
  } as Record<"left" | "right", PanelId>);
  const [paused, setPaused] = useState(false);
  const [introductionOpen, setIntroductionOpen] = useState(false);
  const introductionOpener = useRef<HTMLElement | null>(null);
  const note = useRef<NotePanelHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const previousProject = useRef(project);
  const previousPost = useRef(post);
  const previousActive = useRef(active);
  const section = panelDefinitions.find(item => item.id === (active ?? lastSection))!;

  // Retain each side's content and lazy previews across URL navigation, including history.
  if (active && (lastSection !== active || !visited.includes(active))) {
    if (!visited.includes(active)) setVisited([...visited, active]);
    setLastSection(active);
    setLastOnSide({ ...lastOnSide, [section.side]: active });
  }

  function select(id: SectionId) {
    if (id === active && !project && !post) return;
    const href = sectionHref(id);
    if (project || post) {
      router.push(href, { scroll: false });
      return;
    }
    window.history.pushState(null, "", href);
  }

  const close = useCallback(() => {
    if (stage.current) stage.current.inert = false;
    if (active) {
      document.getElementById(`hub-${active}`)?.focus({ preventScroll: true });
    }
    if (project || post) {
      router.push("/", { scroll: false });
      return;
    }
    window.history.pushState(null, "", "/");
  }, [active, project, post, router]);

  const closeProject = useCallback(() => {
    // Replacing also works for direct arrivals; Back never reopens a closed detail.
    router.replace(sectionHref("work"), { scroll: false });
  }, [router]);

  const closePost = useCallback(() => {
    router.replace(sectionHref("writing"), { scroll: false });
  }, [router]);

  function openIntroduction(opener: HTMLElement) {
    introductionOpener.current = opener;
    setIntroductionOpen(true);
  }

  function closeIntroduction() {
    setIntroductionOpen(false);
    // Return focus to whichever control opened it: the Moon or the cue.
    (introductionOpener.current ?? document.getElementById("hub-introduction"))?.focus({ preventScroll: true });
  }

  function openProject(slug: ProjectSlug) {
    if (project === slug) return;
    window.history.pushState(null, "", projectHref(slug));
  }

  function openPost(slug: PostSlug) {
    if (post === slug) return;
    window.history.pushState(null, "", postHref(slug));
  }

  useEffect(() => {
    syncPortfolioMetadata(project, post);
  }, [project, post]);

  useEffect(() => {
    if (previousProject.current && !project && active === "work") {
      const trigger = document.getElementById(`project-view-${previousProject.current}`);
      trigger?.focus({ preventScroll: true });
    } else if (previousPost.current && !post && active === "writing") {
      document.getElementById(`post-view-${previousPost.current}`)?.focus({ preventScroll: true });
    } else if (previousActive.current && !active) {
      if (stage.current) stage.current.inert = false;
      document.getElementById(`hub-${previousActive.current}`)?.focus({ preventScroll: true });
    }
    previousProject.current = project;
    previousPost.current = post;
    previousActive.current = active;
  }, [active, project, post]);

  useEffect(() => {
    if (active === "note") note.current?.prepare();
  }, [active]);

  useEffect(() => {
    if (searchParams.has("project") && (!project || panelParams.length !== 1 || searchParams.get("panel") !== "work")) {
      router.replace(project ? projectHref(project) : sectionHref(active), { scroll: false });
    } else if (searchParams.has("post") && (!post || panelParams.length !== 1 || searchParams.get("panel") !== "writing")) {
      router.replace(post ? postHref(post) : sectionHref(active), { scroll: false });
    }
  }, [active, project, post, panelParams.length, router, searchParams]);

  useEffect(() => {
    if (!active) return;
    const escape = (event: KeyboardEvent) => {
      // An open dialog handles its own Escape; the panel behind it stays open.
      if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      if (project) closeProject(); else if (post) closePost(); else close();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [active, project, post, close, closeProject, closePost]);

  useEffect(() => {
    // Desktop panels are nonmodal. Only the covered mobile stage is inert.
    const media = window.matchMedia("(max-width: 1000px)");
    const update = () => { if (stage.current) stage.current.inert = Boolean(active) && media.matches; };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [active]);

  const panels = {
    about: <AboutPanel />, resume: <ResumePanel showPreview={visited.includes("resume")} />, work: <WorkPanel active={active === "work"} showPreview={visited.includes("work")} project={project} onProject={openProject} onBack={closeProject} />,
    favorites: <FavoritesPanel active={active === "favorites"} showPreview={visited.includes("favorites")} />, research: <ResearchPanel />,
    writing: <WritingPanel post={post} onPost={openPost} onBack={closePost} onNavigate={href => router.push(href, { scroll: false })} />,
    contact: <ContactPanel />, note: <NotePanel ref={note} />,
  };

  return <main id="main-content" className={`portfolio-home ${styles.hub}`} data-panel={active ? section.side : "closed"}>
    <div ref={stage} className={styles.stage}>
      <div className={styles.identity}>
        <p className={styles.identityEyebrow}>A practice in learning</p>
        <div className={styles.identityHead}>
          {/* Decorative: the name beside it already says who this is. */}
          <Image className={styles.identityPhoto} src="/images/about/omprakash-r-sahani.png" alt="" width={160} height={160} sizes="80px" priority />
          <h1 className={styles.identityName}>Omprakash Sahani</h1>
        </div>
        <p className={styles.identityRole}>Software engineer · ML systems</p>
        <p className={styles.identityAvailability}><span className={styles.availabilityDot} aria-hidden="true" />{availability}</p>
        <nav className={styles.quickLinks} aria-label="Contact">
          <a href="mailto:Omprakash.Sahani1206@gmail.com" aria-label="Email" title="Email"><i className="fas fa-envelope" aria-hidden="true" /></a>
          <a href="https://github.com/OmprakashSahani" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" title="GitHub"><i className="fab fa-github" aria-hidden="true" /></a>
        </nav>
        <p className={styles.identitySummary}>I work on machine learning systems: search and AI evaluation, distributed systems, robotics data. I like building something, measuring it, finding where it breaks, and making it better.</p>
        <div className={styles.identityRecent}>
          <p className={styles.recentLabel} id="recent-work-label">Recent work</p>
          <ul aria-labelledby="recent-work-label">
            {recentProjects.map(({ slug, line }) => <li key={slug}>
              <a href={projectHref(slug)} onClick={event => {
                // Modified clicks keep normal link behaviour (new tab, copy link).
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                openProject(slug);
              }}>{projectDetails[slug].title}</a>
              <span className={styles.recentLine}>{line}</span>
            </li>)}
          </ul>
        </div>
      </div>
      <HubNavigation active={active} onSelect={select} />
      <CentralSystem paused={paused} onToggleMotion={() => setPaused(previous => !previous)} onPlayIntroduction={openIntroduction} />
    </div>
    {(["left", "right"] as const).map(side => {
      const current = panelDefinitions.find(item => item.id === lastOnSide[side])!;
      return <SidePanel key={side} section={current} open={active !== null && section.side === side} onClose={close}>
        {panelDefinitions.filter(item => item.side === side).map(item => <div key={item.id} hidden={item.id !== current.id}>{panels[item.id]}</div>)}
      </SidePanel>;
    })}
    <IntroductionDialog open={introductionOpen} onClose={closeIntroduction} />
  </main>;
}
