import { PortfolioHub } from "@/components/portfolio/PortfolioHub";

// The hub server-renders its URL state: the open panel and any project.
export const dynamic = "force-dynamic";

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <><PortfolioHub />{children}</>;
}
