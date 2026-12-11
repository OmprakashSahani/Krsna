import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { siteDescription as description, siteName, siteTitle, siteUrl } from "@/data/site";
import { FIT_SCRIPT } from "@/components/portfolio/screen-fit";

// Self-hosted and preloaded, so it is usually there for the first paint. Only latin is preloaded; the other
// subsets (Sanskrit, Greek) still load when a page uses them.
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });
// Only the web font's own family: its stand-in is the system's monospace font scaled to match (globals.css).
// Next would add an Arial stand-in, which is not monospaced and rewraps text (Turbopack ignores adjustFontFallback).
const monoFamily = { "--font-jetbrains-mono": mono.style.fontFamily.split(",")[0] } as React.CSSProperties;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: `%s — ${siteName}` },
  description,
  authors: [{ name: "Omprakash Sahani" }],
  creator: "Omprakash Sahani",
  openGraph: { type: "website", title: siteTitle, description, siteName },
  twitter: { card: "summary_large_image", title: siteTitle, description },
  // Google Search Console ownership check (public by design); first made for the earlier omprakash-sahani.vercel.app address.
  verification: { google: "bSAqwN4lUkopPtr-1jdUpk3O5rKXIkSTsS3FZey7pqI" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, colorScheme: "dark", themeColor: "#08090C" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" style={monoFamily} data-scroll-behavior="smooth">
      {/* Scales the home page to the screen before its first paint (screen-fit.ts). */}
      <head><script dangerouslySetInnerHTML={{ __html: FIT_SCRIPT }} /></head>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
        {/* Vercel Web Analytics: page views, no cookies. It records only once enabled in the Vercel project. */}
        <Analytics />
      </body>
    </html>
  );
}
