import type { Metadata } from "next";
import { permanentRedirect, redirect } from "next/navigation";
import { projectMetadata } from "@/data/project-details";
import { portfolioState } from "@/components/portfolio/navigation-state";

type HomeProps = { searchParams: Promise<{ panel?: string | string[]; project?: string | string[] }> };

export async function generateMetadata({ searchParams }: HomeProps): Promise<Metadata> {
  const { panel, project } = await searchParams;
  const state = portfolioState(panel, project);
  return state.project ? projectMetadata(state.project) : { alternates: { canonical: "/" } };
}

// The shared layout owns the shell so route changes preserve panels and focus;
// the panel and project in searchParams are read there and in generateMetadata.
export default async function HomePage({ searchParams }: HomeProps) {
  const { panel, project } = await searchParams;
  // The Kṛṣṇa panel is retired: old /?panel=krishna links go home, as /krishna does.
  // A valid project still wins, since a project-only link opens Work.
  if (panel === "krishna" && !portfolioState(panel, project).project) permanentRedirect("/");
  // Writing is hidden until the first post, so this redirect is temporary.
  if (panel === "writing" && !portfolioState(panel, project).project) redirect("/");
  return null;
}
