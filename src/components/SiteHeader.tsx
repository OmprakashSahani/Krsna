"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ResumeDownloadDialog } from "./ResumeDownloadDialog";

export function SiteHeader() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <header className="site-header">
      <Link className="site-logo" href="/">
        <span className="logo-wordmark">Omprakash Sahani</span>
        <span className="logo-line" aria-hidden="true" />
      </Link>
      <nav aria-label="Primary navigation">
        <a href="https://github.com/OmprakashSahani" target="_blank" rel="noopener noreferrer">GitHub<span className="sr-only"> (opens in a new tab)</span></a>
        <ResumeDownloadDialog />
        <a href="mailto:Omprakash.Sahani1206@gmail.com">Email</a>
      </nav>
    </header>
  );
}
