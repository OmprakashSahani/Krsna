import { introduction } from "./introduction";
import { projectHref } from "./project-details";
import { projects } from "./projects";

// Demos: the work to watch or try. Videos, posters and links come from data/projects.ts and the introduction;
// the ThermalShift AI picture is a screenshot of its live demo (December 2026).
function project(title: string) {
  return projects.find(item => item.title === title)!;
}

export type Demo = {
  title: string;
  area: string;
  text: string;
  video?: { src: string; poster: string; label: string; captions?: string };
  image?: { src: string; alt: string; width: number; height: number };
  links: { label: string; href: string; external: boolean }[];
};

function videoOf(title: string) {
  const preview = project(title).preview;
  return preview?.type === "video" ? { src: preview.src, poster: preview.poster, label: preview.label } : undefined;
}

function links(title: string) {
  const { slug, liveDemo, repository } = project(title);
  return [
    ...(liveDemo ? [{ label: "Live demo", href: liveDemo, external: true }] : []),
    ...(slug ? [{ label: "Case study", href: projectHref(slug), external: false }] : []),
    ...(repository ? [{ label: "GitHub", href: repository, external: true }] : []),
  ];
}

export const demos: Demo[] = [
  {
    title: "Introduction",
    area: "70-second video",
    text: "My introduction, with captions. The same video plays from the Moon on the home page.",
    video: { src: introduction.video, poster: introduction.poster, label: "Introduction video", captions: introduction.captions },
    links: [],
  },
  // The same descriptions as Current work, and one link order on every card: Live demo, Case study, GitHub.
  ...["LeRobot State Atlas", "Codex Benchmark Guardian"].map(title => ({
    title, area: project(title).area, text: project(title).description, video: videoOf(title), links: links(title),
  })),
  {
    title: "ThermalShift AI",
    area: project("ThermalShift AI").area,
    text: project("ThermalShift AI").description,
    image: { src: "/images/projects/thermalshift-ai/live-demo.webp", alt: "The ThermalShift AI live demo: historical evidence for thermal-aware GPU scheduling", width: 1200, height: 750 },
    links: links("ThermalShift AI"),
  },
];
