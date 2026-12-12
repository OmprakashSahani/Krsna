import type { ProjectSlug } from "./project-details";
import { projects } from "./projects";

// The profile card: the résumé's facts at a glance (public/documents/omprakash-sahani-resume.pdf).
// Keep every line here in step with the résumé; the one exception, EvidencePatch's 11 → 12 of 12,
// comes from its case study on this site.
export const resumePath = "/documents/omprakash-sahani-resume.pdf";

export const profileNow: { title: string; detail: string; href?: string; points?: string[]; focus?: boolean }[] = [
  // The paper (as on Now): the drawer's one purple dot.
  { title: "First research paper", detail: "Dec 2026 – now", focus: true,
    points: ["Workspace coverage in open robot-learning datasets; target: ICRA 2027 workshop and arXiv."] },
  // The live app, built on Dream Machines' LeRobot dataset (see the repository's README).
  { title: "LeRobot State Atlas", detail: "Independent open-source project · Jul 2026 – now · idea suggested by Dream Machines (Zurich)", href: "https://lerobot-state-atlas.vercel.app",
    // From the new résumé; the last line from the coverage counts in the post "Starting my first paper".
    points: [
      "URDF forward kinematics and voxelized workspace coverage for dual-arm LeRobot data.",
      "100-episode, 47,455-frame pilot: export 12.4% faster, ~29.7 MiB less memory.",
      "Web viewer with heatmaps and trajectory playback; a Gaussian Splat workspace at ~46 FPS.",
      "In 10 episodes, about three-quarters of visited 2 cm voxels appear in only one episode.",
    ] },
  // Each line says what the new résumé's line for it says (data/resume.ts).
  { title: "Software Developer Intern · Malleable Software", detail: "Jan – Apr 2023",
    points: ["Improved and extended the company’s production platform, with a focus on performance."] },
  { title: "Web Developer and Designer Intern · Wolfox", detail: "Dec 2021 – Jan 2022",
    points: ["Built and styled web pages with HTML, CSS, Bootstrap and JavaScript."] },
];

// The Projects tab: each project's context and result, with its links (from data/projects.ts).
export const profileProjects = [
  { title: "LeRobot State Atlas", context: "Independent open-source project · Jul 2026 – now",
    text: "Validated a 100-episode, 47,455-frame pilot; local export 12.4% faster with ~29.7 MiB less peak memory.", liveDemo: "https://lerobot-state-atlas.vercel.app" },
  { title: "ThermalShift AI", context: "FortyGuard Hackathon ’26",
    text: "20.1% less modelled thermal exposure than First Available in a historical replay, with every deadline met." },
  { title: "SearchEval Lab", context: "Jul 2026",
    text: "Compares TF-IDF, BM25 and hybrid retrieval, with ranking metrics, weak-query analysis and regression checks." },
  { title: "Codex Benchmark Guardian", context: "OpenAI Build Week 2026",
    text: "Detects benchmark regressions in pull requests and proposes a bounded Codex repair, which ships only after protected verification and human approval." },
  { title: "EvidencePatch", context: "micro1 Frontier Engineering Challenge 2026 · Top 50 applicant",
    text: "11 of 12 cases verified became 12 of 12 on a synthetic benchmark, at 1.75× the Codex calls, by separating generation from governance." },
].map(entry => {
  const project = projects.find(item => item.title === entry.title)!;
  return { ...entry, slug: project.slug, repository: project.repository, liveDemo: entry.liveDemo ?? project.liveDemo };
});

export const profileProof: { project: string; text: string; slug?: ProjectSlug; href?: string }[] = [
  { project: "LeRobot State Atlas", slug: "lerobot-state-atlas", text: "validated a 100-episode, 47,455-frame pilot; local export 12.4% faster with ~29.7 MiB less peak memory." },
  { project: "ThermalShift AI", href: "https://github.com/OmprakashSahani/thermalshift-ai", text: "20.1% less modelled thermal exposure than First Available in a historical replay, with every deadline met." },
  { project: "EvidencePatch", slug: "evidencepatch", text: "11 of 12 cases verified became 12 of 12 on a synthetic benchmark, by separating generation from governance." },
];

// Where Omprakash is based and the work he's open to (his own words, December 2026).
export const profileLocation = { city: "Kolhapur", region: "Maharashtra", country: "India", countryCode: "IN" };
export const profileWorkSetup = "Based in Kolhapur, Maharashtra, India · available now · open to remote work and relocation · full-time, research and contract roles";

// The contact row above Close: email, GitHub and the résumé (no LinkedIn, by Omprakash's choice).
export const profileGitHub = "https://github.com/OmprakashSahani";

export const profileEducation = [
  { title: "B.Tech, Computer Science and Engineering", school: "Sanjay Ghodawat University", kind: "CollegeOrUniversity", years: "2020 – 2023", result: "CGPA 8.40/10, First Class with Distinction" },
  { title: "Diploma in Computer Engineering", school: "Dr. D. Y. Patil Polytechnic", kind: "EducationalOrganization", years: "2017 – 2020", result: "73.81%, First Class" },
] as const;

// The profile at a glance shows more about each school (from the new résumé).
export const profileEducationDetails: Record<(typeof profileEducation)[number]["school"], { place: string; points: string[]; coursework?: [group: string, courses: string][] }> = {
  // The transcript's exact course names, grouped; only the O and A+ grades are shown (December 2026).
  "Sanjay Ghodawat University": { place: "Kolhapur", points: [], coursework: [
    ["ML and AI", "Machine Learning, Intelligent Systems (A+), Soft Computing"],
    ["Mathematics and theory", "Mathematics for Modern Computing (A+), Theory of Computation (A+)"],
    ["Systems", "Data Structures (A+), Object-Oriented Programming (O), Operating Systems, Distributed and Parallel Computing, Computer Networks (A+), Microprocessors (A+), Database Management Systems"],
    ["Software practice", "Software Engineering (A+), Agile (A+)"],
  ] },
  "Dr. D. Y. Patil Polytechnic": { place: "Kolhapur", points: ["MSBTE diploma, before the B.Tech."] },
};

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
  { title: "ML & robotics", detail: "LeRobot, URDF forward kinematics, Gaussian Splatting (Nerfstudio, Spark), retrieval evaluation (TF-IDF, BM25, hybrid), scikit-learn, NumPy" },
  { title: "Systems & tools", detail: "FastAPI · Next.js · React · Three.js · OR-Tools · Pytest · GitHub Actions" },
  { title: "Languages", detail: "Python · TypeScript · JavaScript · SQL · HTML/CSS" },
  { title: "Currently learning", detail: "PyTorch · imitation learning (ACT) · reinforcement learning (PPO)" },
];
