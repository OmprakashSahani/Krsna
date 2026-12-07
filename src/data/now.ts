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

// In Omprakash's words (December 2026), lightly edited.
export const nowLearning = [
  "Reading Deepak Pathak’s research on humanoid robotics (he leads Skild AI).",
  "Machine-learning techniques, and how to apply ML within software engineering.",
  "Exploring Dream Machines’ robot-arm data on Hugging Face.",
];

export const nowOpenTo = [availability, profileWorkSetup];

export const nowHello = "If you’re working on something interesting in ML systems, research engineering, developer tools, or just want to say hello, feel free to reach out.";
