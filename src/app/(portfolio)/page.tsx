import type { Metadata } from "next";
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
  await searchParams;
  return null;
}
