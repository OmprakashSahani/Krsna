import type { ProjectSlug } from "./project-details";

// Now: what Omprakash is working on and open to, dated, in his words (December 2026). The paper comes first, so
// the home strip, this page and Research interest tell one story. Update it every month, e.g. "Dataset analysis
// done, starting simulation runs."
export const nowUpdated = { label: "December 2026", date: "2026-12" };

// Each item links to its case study (slug), or is the current paper, linking to a section of the site.
// The paper is the page's one purple card (purple means "this is my work", grey means context).
export const nowBuilding: readonly ({ title: string; text: string; slug: ProjectSlug } | { title: string; text: string; target: string; section: "research"; label: string })[] = [
  {
    title: "Workspace coverage in robot-learning datasets",
    text: "Measuring how much of the reachable workspace open dual-arm datasets actually cover, starting with Dream Machines’ public data on Hugging Face. Next, I’ll test in simulation whether higher-coverage data trains better policies.",
    target: "ICRA 2027 workshop · arXiv preprint",
    section: "research",
    label: "Research interest",
  },
  {
    title: "LeRobot State Atlas",
    text: "The tool behind the paper. I’m adding the coverage measurements to it, and keeping the Gaussian Splatting scene work as a side track.",
    slug: "lerobot-state-atlas",
  },
];

// The paper Omprakash is reading. Authors and venue are from its arXiv page.
export const nowPaper = {
  title: "LocoFormer: Generalist Locomotion via Long-Context Adaptation",
  authors: "Min Liu, Deepak Pathak and Ananye Agarwal",
  surnames: "Liu, Pathak, Agarwal",
  venue: "Skild\u00a0AI, CoRL\u00a02025", // Non-breaking spaces keep each name on one line.
  href: "https://arxiv.org/abs/2509.23745",
};

// What he is learning: specific things, matching the "Currently learning" line on his résumé.
export const nowLearning: { text: string; title?: string; link?: { label: string; href: string } }[] = [
  { text: "PyTorch, by training small models from scratch." },
  { text: "Imitation learning: ACT and Diffusion Policy, the methods the coverage experiments use." },
  { text: "Reinforcement learning: PPO, as background for LocoFormer." },
  {
    title: nowPaper.title,
    text: `Reading {title} (${nowPaper.surnames}; ${nowPaper.venue}).`,
    link: { label: "The paper", href: nowPaper.href },
  },
  { text: "Math foundations: linear algebra and probability, a little every day." },
];

export const nowOpenTo = [
  "Roles and research collaborations in ML systems, robot-learning data and AI evaluation.",
  "Based in Kolhapur, India · available now · open to remote work and relocation · full-time, research and contract roles.",
];

export const nowHello = "If you’re working on robot learning, ML systems or evaluation, or just want to say hello, I’d like to hear from you.";
export const nowEmail = "hello@omprakashsahani.com";
