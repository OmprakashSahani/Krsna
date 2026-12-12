"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { projectDetails, projectHref, type ProjectSlug } from "@/data/project-details";
import { postHref, posts, type PostSlug } from "@/data/writing";
import { siteDescription, siteTitle } from "@/data/site";
import { portfolioState, sectionHref } from "./navigation-state";
import { CentralSystem } from "./CentralSystem";
import { MoonGlobe } from "./MoonGlobe";
import { HomeWork } from "./HomeWork";
import { PhilosophyKey, PhilosophyView } from "./PhilosophyView";
import { ProfileDrawer } from "./ProfileDrawer";
import { MenuList } from "./SectionMenu";
import { SidePanel } from "./SidePanel";
import { AboutPanel } from "./AboutPanel";
import { ResumePanel } from "./ResumePanel";
import { WorkPanel } from "./WorkPanel";
import { ReadingPanel } from "./ReadingPanel";
import { ResearchPanel } from "./ResearchPanel";
import { WritingPanel } from "./WritingPanel";
import { NowPanel } from "./NowPanel";
import { DemosPanel } from "./DemosPanel";
import { NotePanel, type NotePanelHandle } from "./NotePanel";
import { IntroductionDialog } from "./IntroductionDialog";
import { PostRelated } from "@/components/writing/PostRelated";
import { Icon } from "@/components/Icon";
import { panelDefinitions, type PanelId } from "./sections";
import { PHONE_MEDIA, STACKED_MEDIA } from "./layout-media";
import styles from "./portfolio.module.css";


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

// When the visitor was last here; the activity effect below keeps it current.
const LAST_SEEN_KEY = "portfolio-last-seen";

function markSeen() {
  try { window.localStorage.setItem(LAST_SEEN_KEY, String(Date.now())); } catch { /* Private browsing. */ }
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
  // A visit that starts on the home page has every panel in its HTML: all the site's text and links, for search.
  const [startedHome] = useState(() => !active);
  const [lastSection, setLastSection] = useState<PanelId>(active ?? "about");
  const [lastOnSide, setLastOnSide] = useState({
    left: initialSide === "left" && active ? active : "about",
    right: initialSide === "right" && active ? active : "reading",
  } as Record<"left" | "right", PanelId>);
  const [paused, setPaused] = useState(false);
  const [introductionOpen, setIntroductionOpen] = useState(false);
  const introductionOpener = useRef<HTMLElement | null>(null);
  // The menu's items arrive one after another as the page loads; the Moon's diagram is one of them (Personal philosophy).
  // The menu's items and the recent cards arrive one after another only when the page loads.
  const [menuIntro, setMenuIntro] = useState(true);
  // A soft glow on the profile icon on each visit, so visitors see where the profile lives.
  const [profileHint, setProfileHint] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const hub = useRef<HTMLElement>(null);
  // The pulse runs down the line in the first 5.4 s of each 9 s cycle (after 1.5 s), 64 px long; each open circle
  // on the line fills as its centre passes and empties again. The first circle stays filled.
  useEffect(() => {
    const main = hub.current;
    if (!main) return;
    const place = () => {
      const line = getComputedStyle(main, "::before"), box = main.getBoundingClientRect();
      // Boxes on screen are scaled when the page fits the screen (screen-fit.ts); the line's own sizes are not.
      const scale = box.height / (parseFloat(getComputedStyle(main).height) || box.height || 1) || 1;
      const top = parseFloat(line.top), height = parseFloat(line.height);
      if (!height) return;
      const at = (host: HTMLElement, y: number) => host.style.setProperty("--dot-delay", `${(1.5 + 5.4 * ((y - box.top) / scale - top + 32) / (height + 128) - 0.25).toFixed(2)}s`);
      main.querySelectorAll<HTMLElement>("[class*=quickLinks], #hub-menu-list").forEach(host => { const r = host.getBoundingClientRect(); if (r.height) at(host, r.top + r.height / 2); });
      const column = main.querySelector<HTMLElement>("h1")?.parentElement?.parentElement;
      if (column) at(column, column.getBoundingClientRect().bottom - 10);
    };
    place();
    // Where ResizeObserver is missing (older browsers, the test environment), the first placement stands.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    observer?.observe(main);
    return () => observer?.disconnect();
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => setProfileHint(true), 1400);
    return () => clearTimeout(timer);
  }, []);
  const [philosophy, setPhilosophy] = useState(false);
  const note = useRef<NotePanelHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const previousProject = useRef(project);
  const previousPost = useRef(post);
  const previousActive = useRef(active);
  const section = panelDefinitions.find(item => item.id === (active ?? lastSection))!;
  // A card opens in the centre over the blurred home page; a long read in it (About, a case study, a post)
  // also gets a contents list, a progress line and Listen.
  const card = Boolean(active) && section.card;
  const readKey = project ? `project:${project}` : post ? `post:${post}` : active === "about" ? "about" : null;

  // Retain each side's content and lazy previews across URL navigation, including history.
  if (active && (lastSection !== active || !visited.includes(active))) {
    if (!visited.includes(active)) setVisited([...visited, active]);
    setLastSection(active);
    setLastOnSide({ ...lastOnSide, [section.side]: active });
  }

  function select(id: PanelId) {
    setPhilosophy(false);
    setProfileOpen(false);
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
    if (active) document.getElementById(`hub-${active}`)?.focus({ preventScroll: true });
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
    (introductionOpener.current ?? document.getElementById("hub-moon"))?.focus({ preventScroll: true });
  }

  // While the visitor is active here, the visit goes on (at most one write a minute); leaving marks the time too.
  useEffect(() => {
    let last = 0;
    const active = () => { if (Date.now() - last > 60_000) { last = Date.now(); markSeen(); } };
    const away = () => markSeen();
    const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach(type => window.addEventListener(type, active, { passive: true }));
    window.addEventListener("pagehide", away);
    document.addEventListener("visibilitychange", away);
    return () => {
      events.forEach(type => window.removeEventListener(type, active));
      window.removeEventListener("pagehide", away);
      document.removeEventListener("visibilitychange", away);
    };
  }, []);

  function showPhilosophy() {
    setProfileOpen(false);
    if (active) close();
    setPhilosophy(true);
  }

  // On a phone the page sits below the menu: bring its title, and the orbit under it, into view.
  useEffect(() => {
    if (!philosophy || !window.matchMedia?.(PHONE_MEDIA).matches) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Two frames on, once the page has settled into its phone order (the key moves below the page).
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() =>
      document.getElementById("philosophy-title")?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" })); });
    return () => cancelAnimationFrame(frame);
  }, [philosophy]);

  useEffect(() => {
    if (!philosophy) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape" && !document.querySelector("dialog[open]")) setPhilosophy(false); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [philosophy]);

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
    } else if (active && panelParams.length === 1 && searchParams.get("panel") !== active) {
      // A renamed section's old address (?panel=favorites) shows the current one.
      router.replace(sectionHref(active), { scroll: false });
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
    // On wide screens a section opens beside the column, which stays usable; only the covered mobile stage is inert.
    const media = window.matchMedia(STACKED_MEDIA);
    const update = () => { if (stage.current) stage.current.inert = Boolean(active) && media.matches; };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [active]);

  const panels = {
    about: <AboutPanel active={active === "about"} />, resume: <ResumePanel onNavigate={href => router.push(href, { scroll: false })} />, work: <WorkPanel active={active === "work"} showPreview={visited.includes("work")} project={project} onProject={openProject} onBack={closeProject} onNavigate={href => router.push(href, { scroll: false })} />,
    reading: <ReadingPanel onNavigate={href => router.push(href, { scroll: false })} />, research: <ResearchPanel onNavigate={href => router.push(href, { scroll: false })} onNote={() => select("note")} />,
    writing: <WritingPanel post={post} onPost={openPost} onBack={closePost} onNavigate={href => router.push(href, { scroll: false })} />,
    now: <NowPanel onNavigate={href => router.push(href, { scroll: false })} onNote={() => select("note")} />,
    demos: <DemosPanel active={active === "demos"} showPreview={visited.includes("demos")} onNavigate={href => router.push(href, { scroll: false })} />,
    note: <NotePanel ref={note} />,
  };

  return <main ref={hub} id="main-content" className={`portfolio-home ${styles.hub}`} data-panel={active ? card ? "card" : section.side : "closed"} data-view={philosophy ? "philosophy" : "home"} data-profile={profileOpen} data-paused={paused}>
    <div ref={stage} className={styles.stage}>
      <div className={styles.identity}>
        {/* 1 · Who: photo, name, the one title, and the focus in a line. */}
        <div className={styles.identityHead}>
          {/* Decorative: the name beside it already says who this is. */}
          <Image className={styles.identityPhoto} src="/images/about/omprakash-r-sahani.png" alt="" width={160} height={160} sizes="80px" priority />
          <h1 className={styles.identityName}>Omprakash Sahani</h1>
        </div>
        <p className={styles.identityRole}>Software Engineer, ML Systems</p>
        <p className={styles.identityFocus}>I like building something, measuring it, finding where it breaks, and making it better.</p>
        {/* 2 · Actions. */}
        <nav className={styles.quickLinks} aria-label="Résumé, profile and contact">
          <a id="hub-resume" className={styles.actionPill} href={sectionHref("resume")} onClick={event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            select("resume");
          }}>Resume</a>
          <button type="button" className={`${styles.actionPill} ${styles.profileLink}`} aria-haspopup="dialog" aria-controls="profile-drawer"
            data-hint={profileHint} onAnimationEnd={() => setProfileHint(false)} onClick={() => setProfileOpen(true)}><Icon name="user" /> Profile ›</button>
          <a href="https://github.com/OmprakashSahani" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" title="GitHub"><Icon name="github" /></a>
          <a href="mailto:omprakash@omprakashsahani.com" aria-label="Email" title="Email"><Icon name="envelope" /></a>
        </nav>
        {/* 3 · The quiet menu. */}
        <MenuList intro={menuIntro} active={active} philosophy={philosophy}
          onSelect={id => { setMenuIntro(false); select(id); }} onPhilosophy={() => { setMenuIntro(false); showPhilosophy(); }} />
        {/* 4 · The Moon, centred in the space left at the column's foot, as large as fits; it plays the introduction.
            Its label shows when the page opens and comes back every 10 seconds. */}
        <div className={styles.moonRow}>
          <button id="hub-moon" type="button" className={styles.leftMoon} aria-label="Play Omprakash’s introduction video" aria-haspopup="dialog" aria-controls="introduction-dialog"
            onClick={event => openIntroduction(event.currentTarget)}>
            <MoonGlobe paused={paused} />
          </button>
          <button type="button" className={styles.introLink} aria-haspopup="dialog" aria-controls="introduction-dialog" onClick={event => openIntroduction(event.currentTarget)}>
            <span aria-hidden="true">▶</span> Intro video <span className={styles.introLength}>70 s</span>
          </button>
          {/* On Personal philosophy, the Moon steps aside for the page's key. */}
          <PhilosophyKey className={styles.philosophyKey} shown={philosophy} />
        </div>
      </div>
      {/* 5–8 · The work. */}
      <HomeWork onProject={openProject} onWork={() => select("work")} />
      <PhilosophyView shown={philosophy} paused={paused} onPlay={openIntroduction} />
      {philosophy && <button type="button" className={styles.philosophyClose} onClick={() => {
        setPhilosophy(false);
        const item = document.getElementById("hub-philosophy");
        item?.focus({ preventScroll: true });
        // On a phone, back where the page was opened from: the menu (two frames on, once the home page is back above it).
        if (window.matchMedia?.(PHONE_MEDIA).matches) requestAnimationFrame(() => requestAnimationFrame(() => item?.scrollIntoView({ block: "center" })));
      }}><span aria-hidden="true">←</span> Back to home</button>}
      <CentralSystem paused={paused} onToggleMotion={() => setPaused(previous => !previous)} />
    </div>
    {/* Behind a card: the home page, dimmed and blurred. Clicking it closes the card, as with the profile card. */}
    <div className={styles.readingScrim} aria-hidden="true" onClick={close} />
    {(["left", "right"] as const).map(side => {
      const current = panelDefinitions.find(item => item.id === lastOnSide[side])!;
      const shown = active !== null && section.side === side;
      return <SidePanel key={side} section={current} open={shown} onClose={close} long={shown && Boolean(readKey)} readKey={shown ? readKey ?? undefined : undefined}
        related={shown && post ? <PostRelated post={post} onNavigate={href => router.push(href, { scroll: false })} onNote={() => select("note")} /> : undefined}>
        {/* Any other address (a project, a post, a panel) has only its own panel in its HTML; the rest render
            when opened. With every panel's text, search engines took each project and post for a copy of the home page. */}
        {panelDefinitions.filter(item => item.side === side).map(item => <div key={item.id} hidden={item.id !== current.id}>
          {(startedHome || visited.includes(item.id)) && panels[item.id]}
        </div>)}
      </SidePanel>;
    })}
    <IntroductionDialog open={introductionOpen} onClose={closeIntroduction} />
    <ProfileDrawer open={profileOpen} onClose={() => setProfileOpen(false)} />
  </main>;
}
