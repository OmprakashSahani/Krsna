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
import { RecentWork } from "./RecentWork";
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
import { ProfileCard } from "./ProfileCard";
import { Icon } from "@/components/Icon";
import { panelDefinitions, type PanelId, type SectionId } from "./sections";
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

// The profile card opens by itself on a visitor's first two visits, on a wide screen, on a visit that starts
// on the home page. A visit is new after more than 30 minutes away, so a second tab or a reload doesn't count.
const PROFILE_SHOWS_KEY = "profile-card-shows";
const LAST_SEEN_KEY = "portfolio-last-seen";
const VISIT_GAP_MS = 30 * 60 * 1000;
const PROFILE_MAX_SHOWS = 2;
const PROFILE_DELAY_MS = 2000;
const PROFILE_MEDIA = "(min-width: 1001px)";

function markSeen() {
  try { window.localStorage.setItem(LAST_SEEN_KEY, String(Date.now())); } catch { /* Private browsing. */ }
}

// Whether this page load starts a new visit; also records it as the latest moment seen.
function startVisit() {
  try {
    const last = Number(window.localStorage.getItem(LAST_SEEN_KEY)) || 0;
    markSeen();
    return Date.now() - last > VISIT_GAP_MS;
  } catch { return false; }
}

function profileShows() {
  try { return Number(window.localStorage.getItem(PROFILE_SHOWS_KEY)) || 0; } catch { return PROFILE_MAX_SHOWS; }
}

function rememberProfileShown() {
  try { window.localStorage.setItem(PROFILE_SHOWS_KEY, String(profileShows() + 1)); } catch { /* Private browsing. */ }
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
    right: initialSide === "right" && active ? active : "favorites",
  } as Record<"left" | "right", PanelId>);
  const [paused, setPaused] = useState(false);
  const [introductionOpen, setIntroductionOpen] = useState(false);
  const introductionOpener = useRef<HTMLElement | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileTimed, setProfileTimed] = useState(false);
  // After the card closes, its icon glows briefly so visitors see where it lives.
  const [profileHint, setProfileHint] = useState(false);
  // The project tour waits until the first-visit card has had its turn.
  const [tourReady, setTourReady] = useState(false);
  const profileDecided = useRef(false);
  const newVisit = useRef<boolean | null>(null);
  const note = useRef<NotePanelHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const previousProject = useRef(project);
  const previousPost = useRef(post);
  const previousActive = useRef(active);
  const section = panelDefinitions.find(item => item.id === (active ?? lastSection))!;
  // The reading view: a case study or a post opens in it (unless collapsed); About can be expanded into it.
  const detail = project ? `project:${project}` : post ? `post:${post}` : null;
  const [collapsedDetail, setCollapsedDetail] = useState<string | null>(null);
  const [expandedPanel, setExpandedPanel] = useState<PanelId | null>(null);
  const readKey = detail ?? (active === "about" ? "about" : null);
  const reading = detail ? collapsedDetail !== detail : active === "about" && expandedPanel === "about";
  if (expandedPanel && expandedPanel !== active) setExpandedPanel(null);
  if (collapsedDetail && collapsedDetail !== detail) setCollapsedDetail(null);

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

  const toggleReading = useCallback(() => {
    if (detail) setCollapsedDetail(reading ? detail : null);
    else if (active) setExpandedPanel(reading ? null : active);
  }, [active, detail, reading]);

  function openIntroduction(opener: HTMLElement) {
    introductionOpener.current = opener;
    setIntroductionOpen(true);
  }

  function closeIntroduction() {
    setIntroductionOpen(false);
    // Return focus to whichever control opened it: the Moon or the cue.
    (introductionOpener.current ?? document.getElementById("hub-introduction"))?.focus({ preventScroll: true });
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

  useEffect(() => {
    if (profileDecided.current) return;
    newVisit.current ??= startVisit();
    // Not over a section, the intro video, a phone screen, or after its two visits.
    const skip = Boolean(active) || introductionOpen || !window.matchMedia?.(PROFILE_MEDIA).matches
      || !newVisit.current || profileShows() >= PROFILE_MAX_SHOWS;
    const timer = setTimeout(() => {
      profileDecided.current = true;
      if (skip) { setTourReady(true); return; }
      rememberProfileShown();
      setProfileTimed(true);
      setProfileOpen(true);
    }, skip ? 0 : PROFILE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [active, introductionOpen]);

  function openProfile() {
    setProfileTimed(false);
    setProfileOpen(true);
  }

  function closeProfile() {
    setProfileOpen(false);
    setProfileHint(true);
    setTourReady(true);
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
      // Escape leaves an expanded About for its panel; a case study or post goes back to its list.
      if (reading && !detail) toggleReading(); else if (project) closeProject(); else if (post) closePost(); else close();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [active, project, post, detail, reading, toggleReading, close, closeProject, closePost]);

  useEffect(() => {
    // Desktop panels are nonmodal. Only the covered mobile stage, or the stage behind the reading view, is inert.
    const media = window.matchMedia("(max-width: 1000px)");
    const update = () => { if (stage.current) stage.current.inert = Boolean(active) && (media.matches || reading); };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [active, reading]);

  const panels = {
    about: <AboutPanel />, resume: <ResumePanel onNavigate={href => router.push(href, { scroll: false })} />, work: <WorkPanel active={active === "work"} showPreview={visited.includes("work")} project={project} onProject={openProject} onBack={closeProject} />,
    favorites: <FavoritesPanel active={active === "favorites"} showPreview={visited.includes("favorites")} />, research: <ResearchPanel />,
    writing: <WritingPanel post={post} onPost={openPost} onBack={closePost} onNavigate={href => router.push(href, { scroll: false })} />,
    contact: <ContactPanel />, note: <NotePanel ref={note} />,
  };

  return <main id="main-content" className={`portfolio-home ${styles.hub}`} data-panel={active ? section.side : "closed"} data-reading={Boolean(active) && reading}>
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
          <a href="mailto:Omprakash.Sahani1206@gmail.com" aria-label="Email" title="Email"><Icon name="envelope" /></a>
          <a href="https://github.com/OmprakashSahani" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" title="GitHub"><Icon name="github" /></a>
          <button type="button" className={styles.profileLink} aria-label="Profile at a glance" title="Profile at a glance" aria-haspopup="dialog" aria-controls="profile-card"
            data-hint={profileHint} onAnimationEnd={() => setProfileHint(false)} onClick={openProfile}>
            <Icon name="user" />
            {/* Phones only: the card doesn't open by itself there, so the way in is named. */}
            <span className={styles.profileLabel} aria-hidden="true">Profile ›</span>
          </button>
        </nav>
        <p className={styles.identitySummary}><span className={styles.summaryLead}>I work on machine learning systems: search and AI evaluation, distributed systems, robotics data. </span>I like building something, measuring it, finding where it breaks, and making it better.</p>
        <RecentWork ready={tourReady} paused={paused} panelOpen={active !== null} onProject={openProject} onWork={() => select("work")} />
      </div>
      <HubNavigation active={active} onSelect={select} />
      <CentralSystem paused={paused} onToggleMotion={() => setPaused(previous => !previous)} onPlayIntroduction={openIntroduction} />
    </div>
    {/* Clicking beside the reading view returns it to the side panel. */}
    <div className={styles.readingScrim} aria-hidden="true" onClick={toggleReading} />
    {(["left", "right"] as const).map(side => {
      const current = panelDefinitions.find(item => item.id === lastOnSide[side])!;
      const shown = active !== null && section.side === side;
      return <SidePanel key={side} section={current} open={shown} onClose={close}
        reading={shown && reading} readKey={shown ? readKey ?? undefined : undefined} onToggleReading={shown && readKey ? toggleReading : undefined}>
        {/* Any other address (a project, a post, a panel) has only its own panel in its HTML; the rest render
            when opened. With every panel's text, search engines took each project and post for a copy of the home page. */}
        {panelDefinitions.filter(item => item.side === side).map(item => <div key={item.id} hidden={item.id !== current.id}>
          {(startedHome || visited.includes(item.id)) && panels[item.id]}
        </div>)}
      </SidePanel>;
    })}
    <IntroductionDialog open={introductionOpen} onClose={closeIntroduction} />
    <ProfileCard open={profileOpen} timed={profileTimed} onClose={closeProfile} onProject={openProject} onResume={() => select("resume")} onWriting={() => select("writing")} />
  </main>;
}
