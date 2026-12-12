import { projectHref } from "./project-details";
import { projects } from "./projects";
import { postHref } from "./writing";

// The résumé as a page: Omprakash's résumé text for the website (December 2026), research first. The PDF
// beside it (public/documents/omprakash-sahani-resume.pdf) is the older résumé until its new version arrives.
// **…** marks text set in bold.

function project(title: string) {
  const found = projects.find(item => item.title === title);
  if (!found) throw new Error(`No project called ${title}`);
  return found;
}

export type ResumeLink = { label: string; href: string; external: boolean };

function links(title: string): ResumeLink[] {
  const { slug, repository, liveDemo } = project(title);
  return [
    ...(slug ? [{ label: "Case study", href: projectHref(slug), external: false }] : []),
    ...(liveDemo ? [{ label: "Live demo", href: liveDemo, external: true }] : []),
    ...(repository ? [{ label: "GitHub", href: repository, external: true }] : []),
  ];
}

// The PDF's page as a picture (pdf.js render). pdfSha256 is the PDF it was made from: a test fails when the
// PDF changes and the picture doesn't (see tools/resume-image).
export const resumePage = { src: "/images/resume/omprakash-sahani-resume.webp", width: 1400, height: 1812, pdfSha256: "26b1e498853a54859029a10cfeb2405868ac4073b92d0d8c5e2baa10ab8a9ba9" };

export const resumeRole = "Software Engineer, ML Systems";
export const resumeWorkSetup = "Kolhapur, India · available now · open to remote work and relocation · full-time, research and contract roles";
export const resumeEmail = "omprakash@omprakashsahani.com";
export const resumeGitHub = "https://github.com/OmprakashSahani";
export const resumeSummary = "I build tools that measure robot-learning data and ML systems. Five open-source projects with public code since May 2026; first research paper in preparation.";

// The paper: the résumé's one purple item, as on Now and Research interest.
export const resumeResearch = {
  when: "Dec 2026 – present · In preparation",
  title: "Workspace coverage in open robot-learning datasets",
  points: [
    "Studying whether demonstration coverage of a robot’s reachable workspace predicts imitation-learning policy success.",
    "First result (10 episodes, public dual-arm dataset): the busiest 10% of 2 cm voxels hold 58% (left arm) and 47% (right arm) of frames; about three-quarters of visited voxels appear in only one episode.",
    "Next: reachable-workspace estimates from the URDF, then ACT policies in simulation on equal-size subsets with different coverage. Target: ICRA 2027 workshop and arXiv.",
  ],
  links: [
    { label: "Read the post", href: postHref("starting-my-first-paper"), external: false },
    { label: "Research question", href: "/?panel=research", external: false },
  ] satisfies ResumeLink[],
};

export const resumeProjects = [
  { title: "LeRobot State Atlas", status: "Jul 2026 – present", stack: "Python · LeRobot · PyTorch · Next.js · Three.js",
    points: [
      "Built a coverage-analysis tool for dual-arm LeRobot datasets: URDF forward kinematics, tool trajectories and 2 cm voxel coverage. On a 100-episode, 47,455-frame pilot, cut export time by 12.4% and peak memory by about 29.7 MiB.",
      "Built a web viewer with log-scale visit heatmaps, radius queries, rare-region episode search and synchronized trajectory playback.",
      "Reconstructed the robot cell as a Gaussian Splat (Nerfstudio, Spark): 466k Gaussians reduced to a 250k-splat, about 3.8 MiB browser version running at about 46 FPS.",
    ],
    note: "Idea suggested by Dream Machines (Zurich); built independently on their public dataset and robot URDF." },
  { title: "Codex Benchmark Guardian", status: "Jul 2026 · OpenAI Build Week 2026", stack: "Python · FastAPI · Next.js · GitHub Actions",
    points: [
      "Built a pull-request workflow that turns a benchmark regression into a bounded Codex repair task, and accepts the fix only after protected verification and human approval.",
      "On a real pull request, repaired a +135% latency regression to zero material regressions (readiness 70 → 100/100); 162 automated tests.",
    ] },
  { title: "ThermalShift AI", status: "Aug 2026 · FortyGuard Hackathon ’26", stack: "Python · OR-Tools CP-SAT · FastAPI",
    points: ["Built a thermal-aware GPU scheduler on FortyGuard temperature data. In a predeclared historical summer replay, it cut modeled thermal exposure by 20.1% compared with first-available scheduling, with all 10 workloads on time."] },
  { title: "EvidencePatch", status: "Aug 2026 · micro1 Frontier Engineering Challenge 2026", stack: "Python · MCP SDK · Codex CLI",
    points: ["Built an evidence-to-code workflow for clinical-software rules with a deterministic PATCH / NO_PATCH / ESCALATE gate. Verified 12 of 12 synthetic cases, against 11 of 12 for plain Codex, at 1.75× the Codex calls."] },
  { title: "SearchEval Lab", status: "Jul 2026", stack: "Python · scikit-learn · FastAPI",
    points: ["Built a search evaluation framework for TF-IDF, BM25 and hybrid retrieval, with Recall, MRR and NDCG@K, per-query reports and regression thresholds."] },
].map(entry => ({ ...entry, note: "note" in entry ? entry.note : undefined, links: links(entry.title) }));

export const resumeExperience = [
  { title: "Software Developer Intern", where: "Malleable Software Pvt. Ltd.", when: "Jan – Apr 2023",
    points: ["Improved the performance of the company’s production platform and extended its existing features."] },
  { title: "Web Developer and Designer Intern", where: "Wolfox Pvt. Ltd.", when: "Dec 2021 – Jan 2022",
    points: ["Designed and built responsive websites with HTML, CSS, Bootstrap and JavaScript."] },
];

export const resumeEducation = [
  { school: "Sanjay Ghodawat University", title: "B.Tech in Computer Science and Engineering", when: "2020 – 2023", where: "Kolhapur",
    points: [
      "CGPA 8.40/10, First Class with Distinction; semester GPA rose from 7.06 to 8.75.",
      "Coursework: Machine Learning, Intelligent Systems (A+), Mathematics for Modern Computing (A+), Data Structures (A+), Distributed and Parallel Computing, Computer Networks (A+), Microprocessors (A+).",
    ] },
  { school: "Dr. D. Y. Patil Polytechnic", title: "Diploma in Computer Engineering (MSBTE) · 73.81%, First Class", when: "2017 – 2020", where: "Kolhapur", points: [] },
];

export const resumeSkills = [
  { title: "Languages", text: "Python, TypeScript, JavaScript, SQL" },
  { title: "ML and robotics", text: "LeRobot, URDF forward kinematics, Gaussian Splatting (Nerfstudio, Spark), retrieval evaluation, scikit-learn, NumPy, OR-Tools CP-SAT" },
  { title: "Systems and tools", text: "FastAPI, Next.js, React, Three.js, Pytest, GitHub Actions, Linux, Vercel, SQLite" },
  { title: "Learning now", text: "PyTorch, imitation learning (ACT), reinforcement learning (PPO)" },
];

export const resumeMore = "200+ data structures and algorithms problems on LeetCode · English (fluent); Hindi, Marathi and Marwari (native)";
