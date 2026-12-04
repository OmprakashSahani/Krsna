import type { Viewport } from "next";
import { PortfolioHub } from "@/components/portfolio/PortfolioHub";

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#08090C" };
// The hub server-renders its URL state: the open panel and any project.
export const dynamic = "force-dynamic";

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <><PortfolioHub />{children}</>;
}
