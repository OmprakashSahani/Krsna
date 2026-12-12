import { nowPaper } from "./now";
import { postHref } from "./writing";

// Reading: the papers behind Omprakash's research, in the order he is reading them (December 2026). Authors,
// venues and arXiv links were checked against arXiv. When he finishes a paper, move it to readingDone with
// one line in his own words (`took`), and update readingUpdated.
export type Paper = {
  title: string;
  authors: string;
  venue: string;
  href: string;
  notes?: string;
  why?: string;
  took?: string;
};

export const readingUpdated = { label: "December 2026", date: "2026-12" };

export const readingNow: Paper = {
  title: nowPaper.title,
  authors: "Min Liu, Deepak Pathak, Ananye Agarwal",
  venue: "CoRL 2025",
  href: nowPaper.href,
  notes: postHref("reading-locoformer"),
  why: "the basis of my second research question: how much memory a robot policy needs to adapt.",
};

export const readingLists: { title: string; papers: Paper[] }[] = [
  {
    title: "For my first paper (workspace coverage)",
    papers: [
      { title: "Learning Fine-Grained Bimanual Manipulation with Low-Cost Hardware (ACT / ALOHA)", authors: "Tony Z. Zhao, Vikash Kumar, Sergey Levine, Chelsea Finn", venue: "RSS 2023", href: "https://arxiv.org/abs/2304.13705",
        why: "ACT is the policy I’ll train in simulation to test whether coverage predicts success." },
      { title: "Data Quality in Imitation Learning", authors: "Suneel Belkhale, Yuchen Cui, Dorsa Sadigh", venue: "NeurIPS 2023", href: "https://arxiv.org/abs/2306.02437",
        why: "the closest existing work on what makes demonstration data good. My coverage measure has to relate to it." },
      { title: "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion", authors: "Cheng Chi et al.", venue: "RSS 2023", href: "https://arxiv.org/abs/2303.04137",
        why: "the other widely used imitation-learning policy, as a second test of whether the result holds." },
      { title: "Open X-Embodiment: Robotic Learning Datasets and RT-X Models", authors: "Open X-Embodiment Collaboration", venue: "ICRA 2024", href: "https://arxiv.org/abs/2310.08864",
        why: "the largest collection of open robot datasets: candidates for measuring coverage beyond one dataset." },
      { title: "DROID: A Large-Scale In-the-Wild Robot Manipulation Dataset", authors: "Alexander Khazatsky et al.", venue: "RSS 2024", href: "https://arxiv.org/abs/2403.12945",
        why: "a dataset designed for diversity, which makes it a useful contrast for coverage." },
    ],
  },
  {
    title: "For my second question (memory and adaptation)",
    papers: [
      { title: "Attention Is All You Need", authors: "Ashish Vaswani et al.", venue: "NeurIPS 2017", href: "https://arxiv.org/abs/1706.03762",
        why: "the transformer from first principles, before its long-context versions." },
      { title: "Transformer-XL: Attentive Language Models Beyond a Fixed-Length Context", authors: "Zihang Dai et al.", venue: "ACL 2019", href: "https://arxiv.org/abs/1901.02860",
        why: "the segment-level memory that LocoFormer is built on." },
      { title: "RMA: Rapid Motor Adaptation for Legged Robots", authors: "Ashish Kumar, Zipeng Fu, Deepak Pathak, Jitendra Malik", venue: "RSS 2021", href: "https://arxiv.org/abs/2107.04034",
        why: "adaptation with short memory: the baseline LocoFormer improves on." },
      { title: "Proximal Policy Optimization Algorithms", authors: "John Schulman et al.", venue: "2017", href: "https://arxiv.org/abs/1707.06347",
        why: "the reinforcement-learning algorithm LocoFormer is trained with." },
    ],
  },
  {
    title: "For LeRobot State Atlas (workspace reconstruction)",
    papers: [
      { title: "3D Gaussian Splatting for Real-Time Radiance Field Rendering", authors: "Bernhard Kerbl, Georgios Kopanas, Thomas Leimkühler, George Drettakis", venue: "SIGGRAPH 2023", href: "https://arxiv.org/abs/2308.04079",
        why: "the method behind the Gaussian Splat workspace reconstruction in State Atlas." },
    ],
  },
];

// Finished papers, each with what he took from it in his own words. The Read section stays hidden while empty.
export const readingDone: Paper[] = [];
