import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Addresses from before the site became one page, kept so shared links (a résumé in an application,
  // a project in a post) still open the right panel. redirects.test.ts checks the project links.
  async redirects() {
    return [
      { source: "/about", destination: "/?panel=about", permanent: false },
      { source: "/resume", destination: "/?panel=resume", permanent: false },
      { source: "/krishna", destination: "/", permanent: true },
      { source: "/projects", destination: "/?panel=work", permanent: true },
      { source: "/projects/:slug(evidencepatch|lerobot-state-atlas|searcheval-lab)", destination: "/?panel=work&project=:slug", permanent: true },
    ];
  },
};

export default nextConfig;
