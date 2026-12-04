"use client";

import { useEffect, useRef } from "react";
import { introduction } from "@/data/introduction";
import styles from "./IntroductionDialog.module.css";

// Controlled by the hub. The video mounts only while open, so nothing loads
// until a visitor asks for it and closing always stops playback.
export function IntroductionDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  // A drag that starts on the video (e.g. its seek bar) and ends on the backdrop must not close it.
  const pressStartedOnBackdrop = useRef(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      if (typeof element.showModal === "function") element.showModal();
      else {
        // Without native modal support, open it and move focus in so the Escape handler below works.
        element.setAttribute("open", "");
        closeButton.current?.focus();
      }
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
      onPointerDown={event => { pressStartedOnBackdrop.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (event.target === event.currentTarget && pressStartedOnBackdrop.current) requestClose();
        pressStartedOnBackdrop.current = false;
      }}
      onKeyDown={event => {
        // Native modal dialogs close on Escape themselves; the fallback needs this.
        if (event.key === "Escape" && typeof dialog.current?.showModal !== "function") {
          event.preventDefault();
          onClose();
        }
      }}
    >
      {/* Video only: the close button sits just outside its top-right corner. */}
      <button ref={closeButton} type="button" className={styles.close} aria-label="Close introduction" onClick={requestClose}>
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
