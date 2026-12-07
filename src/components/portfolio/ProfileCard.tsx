"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { projectHref, type ProjectSlug } from "@/data/project-details";
import { profileEducation, profileHackathons, profileNow, profileProof, profileSkills, profileWorkSetup, resumePath } from "@/data/profile";
import { availability } from "@/data/site";
import { resumePage } from "@/data/resume";
import { sectionHref } from "./navigation-state";
import styles from "./ProfileCard.module.css";

// How long the card stays when it opens by itself on a first visit. Hovering or typing in it holds it open.
export const PROFILE_SECONDS = 15;

// The résumé's facts at a glance, over the blurred home page. Controlled by the hub: it opens from the
// profile icon, or once by itself (timed) on a first visit to the home page.
export function ProfileCard({ open, timed, onClose, onProject, onWriting }: {
  open: boolean;
  timed: boolean;
  onClose: () => void;
  onProject: (slug: ProjectSlug) => void;
  onWriting: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const pressStartedOnBackdrop = useRef(false);
  const [view, setView] = useState<"profile" | "resume">("profile");
  const [counting, setCounting] = useState(timed);
  const [hovered, setHovered] = useState(false);

  // Each opening starts on the profile, counting down only if it opened by itself.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    setView("profile");
    if (open) { setCounting(timed); setHovered(false); }
  }

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      if (typeof element.showModal === "function") {
        element.showModal();
        // Focus the card itself, not the close button: no focus ring on arrival; Tab reaches the close button next.
        element.focus();
      } else {
        element.setAttribute("open", "");
        closeButton.current?.focus();
      }
    } else if (!open && element.open) {
      if (typeof element.close === "function") element.close();
      else element.removeAttribute("open");
    }
  }, [open]);

  function requestClose() {
    const element = dialog.current;
    if (element && typeof element.close === "function" && element.open) element.close();
    else onClose();
  }

  function follow(event: MouseEvent, action: () => void) {
    // Modified clicks keep normal link behaviour (new tab, copy link).
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    requestClose();
    action();
  }

  function showResume() {
    setCounting(false);
    setView("resume");
  }

  return (
    <dialog
      ref={dialog}
      id="profile-card"
      className={styles.card}
      aria-labelledby="profile-card-title"
      data-view={view}
      onClose={onClose}
      tabIndex={-1}
      // The backdrop counts as the dialog too, so "over the card" means inside its box.
      onPointerMove={event => {
        const box = event.currentTarget.getBoundingClientRect();
        setHovered(event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={event => { pressStartedOnBackdrop.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (event.target === event.currentTarget && pressStartedOnBackdrop.current) requestClose();
        pressStartedOnBackdrop.current = false;
      }}
      onKeyDown={event => {
        if (event.key === "Escape") {
          // Native modal dialogs close on Escape themselves; the fallback needs this.
          if (typeof dialog.current?.showModal !== "function") { event.preventDefault(); onClose(); }
          return;
        }
        // Someone reading with the keyboard keeps the card until they close it.
        setCounting(false);
      }}
    >
      {/* Mounted only while open, like the intro video: closed, the page carries none of it. */}
      {open && <>
      <header className={styles.head}>
        <p className={styles.eyebrow}>Profile at a glance</p>
        <h2 id="profile-card-title" className={styles.name}>Omprakash Sahani</h2>
        <p className={styles.role}>Software engineer · ML systems</p>
        <p className={styles.open}><span className={styles.dot} aria-hidden="true" />{availability}</p>
        <p className={styles.where}>{profileWorkSetup}</p>
        <button ref={closeButton} type="button" className={styles.close} aria-label="Close profile" onClick={requestClose}>
          <span aria-hidden="true">×</span>
        </button>
      </header>

      {/* Four columns on wide screens, so the card grows wider rather than taller; three, two and one on narrower ones. */}
      {view === "profile" ? <div className={styles.body}>
        <div className={styles.column}>
          <Facts id="profile-now" label="Now" items={profileNow} />
          <Facts id="profile-education" label="Education" items={profileEducation.map(item => ({ title: item.title, detail: `${item.school} · ${item.years} · ${item.result}` }))} />
        </div>
        <div className={styles.column}>
          <section aria-labelledby="profile-proof">
            <h3 id="profile-proof" className={styles.label}>Proof</h3>
            <ul className={styles.list}>{profileProof.map(item => <li key={item.project}>
              {item.slug
                ? <a href={projectHref(item.slug)} onClick={event => follow(event, () => onProject(item.slug!))}>{item.project}</a>
                : <External href={item.href!}>{item.project}</External>}
              <span>{item.text}</span>
            </li>)}</ul>
          </section>
        </div>
        <div className={styles.column}>
          <section aria-labelledby="profile-hackathons">
            <h3 id="profile-hackathons" className={styles.label}>Hackathons</h3>
            <ul className={styles.list}>{profileHackathons.map(item => <li key={item.title}>
              <b>{item.title}</b>
              <span><External href={item.href}>{item.project}</External> · {item.note}</span>
            </li>)}</ul>
          </section>
        </div>
        <div className={styles.column}>
          <Facts id="profile-skills" label="Skills" items={profileSkills} />
        </div>
      </div> : <div className={styles.resume}>
        {/* The PDF's page as a picture: many browsers, most phones among them, can't show a PDF inside a page. */}
        <a href={resumePath} target="_blank" rel="noopener noreferrer" className={styles.resumeDocument}>
          <Image src={resumePage.src} alt="Omprakash Sahani’s résumé, page 1" width={resumePage.width} height={resumePage.height} sizes="(max-width: 940px) 100vw, 840px" />
          <span className="sr-only"> (opens the PDF in a new tab)</span>
        </a>
      </div>}

      <footer className={styles.actions}>
        {view === "profile" ? <>
          <button type="button" className={styles.primary} onClick={showResume}>View résumé</button>
          <a href={sectionHref("writing")} onClick={event => follow(event, onWriting)}>Read the notes</a>
          <a href="mailto:Omprakash.Sahani1206@gmail.com">Email</a>
          <a href="https://github.com/OmprakashSahani" target="_blank" rel="noopener noreferrer">GitHub<span className="sr-only"> (opens in a new tab)</span> ↗</a>
        </> : <>
          <button type="button" className={styles.primary} onClick={() => setView("profile")}>← Back to profile</button>
          <a href={resumePath} download>Download résumé ↓</a>
        </>}
      </footer>

      {/* The time left, when it opened by itself; when it runs out, the card closes. */}
      {counting && <span className={styles.countdown} data-held={hovered} style={{ animationDuration: `${PROFILE_SECONDS}s` }}
        onAnimationEnd={requestClose} aria-hidden="true" />}
      </>}
    </dialog>
  );
}

function Facts({ id, label, items }: { id: string; label: string; items: { title: string; detail: string; href?: string }[] }) {
  return <section aria-labelledby={id}>
    <h3 id={id} className={styles.label}>{label}</h3>
    <ul className={styles.list}>{items.map(item => <li key={item.title}>
      {item.href ? <External href={item.href}>{item.title}</External> : <b>{item.title}</b>}
      <span>{item.detail}</span>
    </li>)}</ul>
  </section>;
}

function External({ href, children }: { href: string; children: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<span className="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">↗</span></a>;
}
