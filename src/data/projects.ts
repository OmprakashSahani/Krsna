import { type ProjectSlug } from "./project-details";

export type ProjectPreview =
  | {
      type: "video";
      src: string;
      poster: string;
      label: string;
    }
  | {
      // A drawing of what the project does (marked "Illustration"), for a project with no demo or picture yet.
      type: "illustration";
      src: string;
      alt: string;
    }
  | {
      type: "certificate";
      src: string;
      href: string;
      alt: string;
      width: number;
      height: number;
    }
  | {
      // A screenshot of the project's own result or live demo, linking to it.
      type: "screenshot";
      src: string;
      href: string;
      label: string;
      alt: string;
      width: number;
      height: number;
    };

export type Project = {
  title: string;
  area: string;
  description: string;
  // A purple label above the title on its Current work card: the main work, like the purple cards on Now and Research.
  focus?: string;
  slug?: ProjectSlug;
  repository?: string;
  liveDemo?: string;
  preview?: ProjectPreview;
};

export const projects: readonly Project[] = [
  {
    title: "SplatLab",
    area: "Gaussian Splatting",
    description:
      "Gaussian Splatting tool for asset inspection, camera analysis, rendering, and performance diagnostics.",
    repository: "https://github.com/OmprakashSahani-Labs/splatlab",
    preview: {
      type: "illustration",
      src: "/images/projects/splatlab/illustration.svg",
      alt: "Illustration of Gaussian Splatting: a cloud of Gaussians, the camera viewing it, and a frame-time strip",
    },
  },
  {
    title: "Atlas AI",
    area: "ML infrastructure",
    description:
      "ML systems platform for transformers, distributed runtime, inference serving, benchmarking, and observability.",
    repository: "https://github.com/OmprakashSahani/atlas-ai",
    preview: {
      type: "illustration",
      src: "/images/projects/atlas-ai/illustration.svg",
      alt: "Illustration of ML infrastructure: transformer layers, a four-rank distributed runtime, serving, and benchmark traces",
    },
  },
  {
    title: "EvidencePatch",
    area: "Software evidence",
    description:
      "Evidence-to-code workflow for clinical-software rules: a deterministic PATCH / NO_PATCH / ESCALATE gate with provenance checks. 12 of 12 synthetic cases verified, against 11 of 12 for plain Codex.",
    slug: "evidencepatch",
    repository: "https://github.com/OmprakashSahani/evidencepatch",
    // The disposition section of the public MCP demo on GitHub (docs/public_mcp_demo.md), December 2026.
    preview: {
      type: "screenshot",
      src: "/images/projects/evidencepatch/public-mcp-demo-escalate.webp",
      href: "https://github.com/OmprakashSahani/evidencepatch/blob/main/docs/public_mcp_demo.md",
      label: "EvidencePatch public MCP demo",
      alt: "EvidencePatch public MCP demo result: action ESCALATE, human review required, no files changed, repository clean, and all five provenance checks passed",
      width: 1200,
      height: 690,
    },
  },
  {
    title: "Codex Benchmark Guardian",
    area: "Benchmark engineering",
    description:
      "Turns a pull-request performance regression into a bounded Codex repair task, then verifies the fix against protected benchmark evidence. On a real PR: a +135% latency regression fixed to zero material regressions.",
    slug: "codex-benchmark-guardian",
    repository: "https://github.com/OmprakashSahani/codex-benchmark-guardian",
    liveDemo: "https://codex-benchmark-guardian.vercel.app",
    preview: {
      type: "video",
      src: "/videos/projects/codex-benchmark-guardian/demo.mp4",
      poster: "/images/projects/codex-benchmark-guardian-demo.webp",
      label: "Codex Benchmark Guardian OpenAI Build Week demo",
    },
  },
  {
    title: "ThermalShift AI",
    area: "GPU scheduling",
    description:
      "GPU scheduler that moves flexible AI workloads across sites and hours to cut modeled heat exposure, using FortyGuard temperature data and OR-Tools CP-SAT. Summer replay: 20.1% lower than First Available, all 10 workloads on time.",
    slug: "thermalshift-ai",
    repository: "https://github.com/OmprakashSahani/thermalshift-ai",
    liveDemo: "https://thermalshift-ai.onrender.com/",
    // The same live-demo screenshot as Demos (December 2026); the certificate is on the case study.
    preview: {
      type: "screenshot",
      src: "/images/projects/thermalshift-ai/live-demo.webp",
      href: "https://thermalshift-ai.onrender.com/",
      label: "ThermalShift AI live demo",
      alt: "The ThermalShift AI live demo: historical evidence for thermal-aware GPU scheduling",
      width: 1200,
      height: 750,
    },
  },
  {
    title: "SearchEval Lab",
    area: "Search evaluation",
    description:
      "Search evaluation framework for TF-IDF, BM25, hybrid retrieval, ranking metrics, weak-query analysis, and regression checks.",
    slug: "searcheval-lab",
    repository: "https://github.com/OmprakashSahani/searcheval-lab",
    preview: {
      type: "illustration",
      src: "/images/projects/searcheval-lab/illustration.svg",
      alt: "Illustration of search evaluation: one query ranked by TF-IDF, BM25 and hybrid retrieval, with a regression check",
    },
  },
  {
    title: "LeRobot State Atlas",
    area: "Robotics data systems",
    description:
      "Dual-arm LeRobot dataset analysis: workspace coverage from URDF forward kinematics, tool trajectories, and Gaussian Splat scene reconstruction.",
    focus: "Current focus · Paper in progress",
    slug: "lerobot-state-atlas",
    repository: "https://github.com/OmprakashSahani/lerobot-state-atlas",
    liveDemo: "https://lerobot-state-atlas.vercel.app",
    preview: {
      type: "video",
      src: "/videos/projects/lerobot-state-atlas/gaussian-splat-demo.mp4",
      poster: "/images/projects/lerobot-workspace.jpg",
      label: "Gaussian Splat workspace reconstruction demo",
    },
  },
] as const;
