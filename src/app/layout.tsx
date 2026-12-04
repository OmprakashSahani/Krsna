import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";

const description = "Portfolio of Omprakash Sahani, a software engineer working on machine learning systems: search and AI evaluation, distributed systems, and robotics data.";

export const metadata: Metadata = {
  metadataBase: new URL("https://krsna-supreme-personality-of-godhead.vercel.app"),
  title: { default: "Omprakash Sahani — Software Engineer, ML Systems", template: "%s — Omprakash Sahani" },
  description,
  authors: [{ name: "Omprakash Sahani" }],
  creator: "Omprakash Sahani",
  openGraph: { type: "website", title: "Omprakash Sahani — Software Engineer, ML Systems", description, siteName: "Omprakash Sahani" },
  twitter: { card: "summary", title: "Omprakash Sahani — Software Engineer, ML Systems", description },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <div className="site-shell">
          <SiteHeader />
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
