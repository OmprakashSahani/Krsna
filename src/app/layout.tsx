import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./globals.css";
import { siteDescription as description, siteName, siteTitle, siteUrl } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteTitle, template: `%s — ${siteName}` },
  description,
  authors: [{ name: "Omprakash Sahani" }],
  creator: "Omprakash Sahani",
  openGraph: { type: "website", title: siteTitle, description, siteName },
  twitter: { card: "summary_large_image", title: siteTitle, description },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, colorScheme: "dark", themeColor: "#08090C" };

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
