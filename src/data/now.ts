import { availability } from "./site";
import { profileWorkSetup } from "./profile";

// Now: what Omprakash is working on and open to, dated. Every line here is his own wording from elsewhere on
// the site (the LeRobot State Atlas case study, the résumé, the old Contact panel); update it every month or two.
export const nowUpdated = { label: "December 2026", date: "2026-12" };

export const nowBuilding = [
  {
    title: "LeRobot State Atlas",
    text: "Extending the atlas toward reconstructed environment context using Gaussian Splatting, together with viewing diagnostics, camera constraints, and the calibration work required to relate the reconstructed scene to the robot workspace.",
    slug: "lerobot-state-atlas",
  },
  {
    title: "SplatLab",
    text: "In progress: a Gaussian Splatting tool for asset inspection, camera analysis, rendering, and performance diagnostics.",
    href: "https://github.com/OmprakashSahani-Labs/splatlab",
  },
] as const;

// The paper Omprakash is reading. Authors and venue are from its arXiv page.
export const nowPaper = {
  title: "LocoFormer: Generalist Locomotion via Long-Context Adaptation",
  authors: "Min Liu, Deepak Pathak and Ananye Agarwal",
  surnames: "Liu, Pathak, Agarwal",
  venue: "Skild\u00a0AI, CoRL\u00a02025", // Non-breaking spaces keep each name on one line.
  href: "https://arxiv.org/abs/2509.23745",
};

// In Omprakash's words (December 2026), lightly edited.
export const nowLearning: { text: string; title?: string; link?: { label: string; href: string } }[] = [
  {
    title: nowPaper.title,
    text: `Reading {title}, by ${nowPaper.authors} (${nowPaper.venue}).`,
    link: { label: "The paper", href: nowPaper.href },
  },
  { text: "Humanoid robotics more broadly." },
  { text: "Machine-learning techniques, and how to apply ML within software engineering." },
  { text: "Exploring Dream Machines’ robot-arm data on Hugging Face." },
];

export const nowOpenTo = [availability, profileWorkSetup];

export const nowHello = "If you’re working on something interesting in ML systems, research engineering, developer tools, or just want to say hello, feel free to reach out.";
