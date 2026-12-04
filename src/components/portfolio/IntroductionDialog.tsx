"use client";

import { useEffect, useRef } from "react";
import { introduction } from "@/data/introduction";
import styles from "./IntroductionDialog.module.css";

// Controlled by the hub. The video mounts only while open, so nothing loads
// until a visitor asks for it and closing always stops playback.
export function IntroductionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      if (typeof element.showModal === "function") element.showModal();
      else element.setAttribute("open", "");
      // The click that opened the dialog allows playback with sound.
      video.current?.play?.()?.catch(() => {});
    } else if (!open && element.open) {
      if (typeof element.close === "function") element.close();
      else element.removeAttribute("open");
    }
  }, [open]);

  function requestClose() {
    const element = dialog.current;
    if (element && typeof element.close === "function") element.close();
    else onClose();
  }

  return (
    <dialog
      ref={dialog}
      id="introduction-dialog"
      className={styles.dialog}
      aria-label="Omprakash Sahani’s introduction video"
      onClose={onClose}
      onClick={event => { if (event.target === event.currentTarget) requestClose(); }}
    >
      {/* Video only: the close button sits just outside its top-right corner. */}
      <button type="button" className={styles.close} aria-label="Close introduction" onClick={requestClose}>
        <span aria-hidden="true">×</span>
      </button>
      {open && (
        <video
          ref={video}
          className={styles.video}
          src={introduction.video}
          poster={introduction.poster}
          controls
          playsInline
          preload="auto"
          aria-label="Introduction video"
        >
          <track kind="captions" src={introduction.captions} srcLang="en" label="English" default />
        </video>
      )}
    </dialog>
  );
}
