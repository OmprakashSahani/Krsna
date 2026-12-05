import type { ProjectSlug } from "./project-details";
import { projects } from "./projects";

// The profile card: the résumé's facts at a glance (public/documents/omprakash-sahani-resume.pdf).
// Keep every line here in step with the résumé; the one exception, EvidencePatch's 11 → 12 of 12,
// comes from its case study on this site.
export const resumePath = "/documents/omprakash-sahani-resume.pdf";

export const profileNow: { title: string; detail: string; href?: string }[] = [
  // The live app, built on Dream Machines' LeRobot dataset (see the repository's README).
  { title: "Open-source collaborator · LeRobot State Atlas", detail: "Dream Machines collaboration · Jul 2026 – now", href: "https://lerobot-state-atlas.vercel.app" },
  { title: "Independent ML systems engineering", detail: "Open-source projects · Jul 2024 – now" },
];

export const profileProof: { project: string; text: string; slug?: ProjectSlug; href?: string }[] = [
  { project: "LeRobot State Atlas", slug: "lerobot-state-atlas", text: "validated a 100-episode, 47,455-frame pilot; local export 12.4% faster with ~29.7 MiB less peak memory." },
  { project: "ThermalShift AI", href: "https://github.com/OmprakashSahani/thermalshift-ai", text: "20.1% less modelled thermal exposure than First Available in a historical replay, with every deadline met." },
  { project: "EvidencePatch", slug: "evidencepatch", text: "11 of 12 cases verified became 12 of 12 on a synthetic benchmark, by separating generation from governance." },
];

// Where Omprakash is based and the work he's open to (his own words, December 2026).
export const profileLocation = { city: "Kolhapur", region: "Maharashtra", country: "India", countryCode: "IN" };
export const profileWorkSetup = "Based in Kolhapur, Maharashtra, India · open to remote work and relocation · full-time, research and contract roles";

export const profileEducation = [
  { title: "B.Tech, Computer Science and Engineering", school: "Sanjay Ghodawat University", kind: "CollegeOrUniversity", years: "2020 – 2023", result: "CGPA 8.40/10, First Class with Distinction" },
  { title: "Diploma in Computer Engineering", school: "Dr. D. Y. Patil Polytechnic", kind: "EducationalOrganization", years: "2017 – 2020", result: "First Class" },
] as const;

// Each entry links to its project's live demo, or its repository when there is no demo (from data/projects.ts).
export const profileHackathons = [
  { title: "OpenAI Build Week 2026", project: "Codex Benchmark Guardian", note: "live demo" },
  { title: "micro1 Frontier Engineering Challenge 2026", project: "EvidencePatch", note: "Top 50 applicant" },
  { title: "FortyGuard Hackathon ’26", project: "ThermalShift AI", note: "live demo" },
].map(entry => {
  const project = projects.find(item => item.title === entry.project)!;
  return { ...entry, href: (project.liveDemo ?? project.repository)! };
});

export const profileSkills = [
  { title: "ML & systems", detail: "Transformers, distributed training, inference serving, robotics kinematics, Gaussian Splatting" },
  { title: "Evaluation & performance", detail: "Retrieval and evaluation, benchmarking, regression analysis, runtime profiling" },
  { title: "Tools", detail: "Python · TypeScript · FastAPI · Next.js · LeRobot · Nerfstudio" },
];
