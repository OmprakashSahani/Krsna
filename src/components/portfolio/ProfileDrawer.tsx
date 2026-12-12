"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { profileEducation, profileEducationDetails, profileHackathons, profileGitHub, profileNow, profileProjects, profileSkills, profileWorkSetup, resumePath } from "@/data/profile";
import { nowEmail } from "@/data/now";
import styles from "./ProfileCard.module.css";

// Profile › opens the profile across the whole right side, like the other sections, with the column still in
// view and usable: Experience beside Education, Skills beside Hackathons, Close at the bottom. Escape or Close closes it.
export function ProfileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"background" | "skills">("background");

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) { element.show?.(); element.focus(); }
    else if (!open && element.open) element.close?.();
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") element.close?.(); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);

  return <dialog ref={dialog} id="profile-drawer" className={styles.drawer} aria-labelledby="profile-drawer-title" tabIndex={-1} onClose={onClose}>
    {open && <div className={styles.drawerBody}>
      <header className={styles.glanceHead}>
        <h2 id="profile-drawer-title" className={styles.drawerTitle}>Profile</h2>
        <p className={styles.where}>{profileWorkSetup}</p>
      </header>

      {/* Two tabs, each one row of two, so the profile fits on one screen. */}
      <div className={styles.drawerTabs} role="tablist" aria-label="Profile">
        {([["background", "Experience & education"], ["skills", "Skills & hackathons"]] as const).map(([id, label]) =>
          <button key={id} type="button" role="tab" id={`drawer-tab-${id}`} aria-selected={tab === id} aria-controls="drawer-tab-panel" className={styles.tab} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <div id="drawer-tab-panel" role="tabpanel" aria-labelledby={`drawer-tab-${tab}`}>
      {tab === "background" && <div className={styles.drawerRow}>
      <Block id="drawer-experience" label="Experience">
        <ul className={styles.list}>{profileNow.map(item => <li key={item.title} data-focus={item.focus || undefined}>
          {item.href ? <External href={item.href}>{item.title}</External> : <b>{item.title}</b>}
          <span>{item.detail}</span>
          {item.points && <ul className={styles.points}>{item.points.map(point => <li key={point}>{point}</li>)}</ul>}
        </li>)}</ul>
      </Block>

      <Block id="drawer-education" label="Education">
        <ul className={styles.schools}>{profileEducation.map((item, index) => {
          const details = profileEducationDetails[item.school];
          return <li key={item.school}>
            <SchoolMark kind={index === 0 ? "university" : "polytechnic"} />
            <div>
              <b>{item.school}</b>
              <span className={styles.schoolMeta}>{item.title} · {item.years} · {details.place}</span>
              <span className={styles.schoolResult}>{item.result}</span>
              {details.points.length > 0 && <ul className={styles.points}>{details.points.map(point => <li key={point}>{point}</li>)}</ul>}
              {details.coursework && <>
                <p className={styles.courseworkLabel}>Coursework</p>
                <ul className={styles.points}>{details.coursework.map(([group, courses]) => <li key={group}><b className={styles.courseGroup}>{group}:</b> {courses}</li>)}</ul>
              </>}
            </div>
          </li>;
        })}</ul>
      </Block>

      </div>}
      {tab === "skills" && <div className={styles.drawerRow}>
      <Block id="drawer-skills" label="Skills">
        <ul className={styles.list}>{profileSkills.map(item => <li key={item.title}><b>{item.title}</b><span>{item.detail}</span></li>)}</ul>
      </Block>

      <Block id="drawer-hackathons" label="Hackathons">
        <ul className={styles.list}>{profileHackathons.map(item => {
          const project = profileProjects.find(entry => entry.title === item.project);
          return <li key={item.title}>
            <b>{item.title}</b>
            <span><External href={item.href}>{item.project}</External> · {item.note}</span>
            {project && <span className={styles.hackResult}>{project.text}</span>}
          </li>;
        })}</ul>
      </Block>

      </div>}
      </div>

      <footer className={styles.drawerFoot}>
        <p className={styles.drawerContact}>
          <a href={`mailto:${nowEmail}`}>{nowEmail}</a>
          <span aria-hidden="true"> · </span><External href={profileGitHub}>GitHub</External>
          <span aria-hidden="true"> · </span><External href={resumePath}>Résumé (PDF)</External>
        </p>
        <button type="button" className={styles.primary} onClick={() => dialog.current?.close()}>Close ×</button>
      </footer>
    </div>}
  </dialog>;
}

// A drawn mark for each school (not either school's logo): a columned hall for the university, a gear for the polytechnic.
function SchoolMark({ kind }: { kind: "university" | "polytechnic" }) {
  return <span className={styles.schoolMark} aria-hidden="true">
    <svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {kind === "university" ? <>
        <path d="M8 19 24 10l16 9" /><path d="M10 19h28" />
        <path d="M13 22v12M19.5 22v12M28.5 22v12M35 22v12" />
        <path d="M9 36h30M7 39h34" /><circle cx="24" cy="16" r="1.6" />
      </> : <>
        <circle cx="24" cy="24" r="6" />
        <path d="M24 10v5M24 33v5M10 24h5M33 24h5M14.1 14.1l3.5 3.5M30.4 30.4l3.5 3.5M14.1 33.9l3.5-3.5M30.4 17.6l3.5-3.5" />
        <circle cx="24" cy="24" r="12" strokeDasharray="2 3" />
      </>}
    </svg>
  </span>;
}

function Block({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return <section aria-labelledby={id} className={styles.drawerBlock}>
    <h3 id={id} className={styles.label}>{label}</h3>
    {children}
  </section>;
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<span className="sr-only"> (opens in a new tab)</span> <span aria-hidden="true">↗</span></a>;
}
