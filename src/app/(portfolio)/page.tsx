import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { projectMetadata } from "@/data/project-details";
import { postMetadata } from "@/data/writing";
import { portfolioState } from "@/components/portfolio/navigation-state";
import { jsonLdScript, personJsonLd } from "@/data/structured-data";

type HomeProps = { searchParams: Promise<{ panel?: string | string[]; project?: string | string[]; post?: string | string[] }> };

export async function generateMetadata({ searchParams }: HomeProps): Promise<Metadata> {
  const { panel, project, post } = await searchParams;
  const state = portfolioState(panel, project, post);
  if (state.project) return projectMetadata(state.project);
  return state.post ? postMetadata(state.post) : { alternates: { canonical: "/" } };
}

// The shared layout owns the shell so route changes preserve panels and focus;
// the panel, project and post in searchParams are read there and in generateMetadata.
export default async function HomePage({ searchParams }: HomeProps) {
  const { panel, project } = await searchParams;
  // The Kṛṣṇa panel is retired: old /?panel=krishna links go home, as /krishna does.
  // A valid project still wins, since a project-only link opens Work.
  if (panel === "krishna" && !portfolioState(panel, project).project) permanentRedirect("/");
  // Not visible: tells search engines who the site is about.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(personJsonLd) }} />;
}
