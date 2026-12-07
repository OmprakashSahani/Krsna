import { projectHref } from "./project-details";
import { projects } from "./projects";

// The résumé as a page: the same words as public/documents/omprakash-sahani-resume.pdf, in the same order of
// importance for a quick read. Keep the two in step. **…** marks what the PDF sets in bold.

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

export const resumeSummary = "Build open-source ML systems for evaluation, benchmarking, distributed training, search, and observability.";

export const resumeExperience = [
  {
    title: "LeRobot State Atlas – Dream Machines Collaboration",
    role: "Open-Source Collaborator",
    when: "Jul 2026 – Present",
    where: "Remote",
    points: [
      "Built **LeRobot State Atlas** to analyze dual-arm LeRobot datasets using URDF-based forward kinematics, tool trajectories, and voxelized workspace coverage; validated a **100-episode, 47,455-frame pilot** and cut local export time by **12.4%** while cutting peak RSS by ~**29.7 MiB**.",
      "Added a **Gaussian Splat environment workflow** using Nerfstudio and the Spark Gaussian renderer; evaluated a 466k-Gaussian reconstruction and a **250k-splat (~3.8 MiB) browser representation** that rendered at ~**46 FPS** in local diagnostics.",
    ],
    links: links("LeRobot State Atlas"),
  },
  {
    title: "Independent ML Systems Engineering",
    role: "Open-Source Projects",
    when: "Jul 2024 – Present",
    where: "Remote",
    points: ["Build open-source ML systems for evaluation, benchmarking, distributed training, search, and observability."],
    links: [] as ResumeLink[],
  },
];

export const resumeProjects = [
  { title: "SplatLab", status: "In Progress", text: "Gaussian Splatting tool for asset inspection, camera analysis, rendering, and performance diagnostics." },
  { title: "SearchEval Lab", status: "In Progress", text: "Search evaluation framework for TF-IDF, BM25, hybrid retrieval, ranking metrics, weak-query analysis, and regression checks." },
  { title: "Atlas AI", text: "ML systems platform for transformers, distributed runtime, inference serving, benchmarking, and observability." },
  { title: "Codex Benchmark Guardian", text: "Benchmark regression and repair workflow for pull requests with deterministic analysis, FastAPI/Next.js tooling, protected verification, and human approval." },
].map(entry => ({ ...entry, links: links(entry.title) }));

export const resumeRecognition = [
  { title: "OpenAI Build Week 2026", project: "Codex Benchmark Guardian", text: "Submitted a bounded Codex repair workflow for benchmark regressions with protected verification and human approval." },
  { title: "micro1 Frontier Engineering Challenge 2026", project: "EvidencePatch", text: "Selected as a **Top 50 Applicant**; built a governed evidence-to-code workflow with deterministic provenance verification." },
  { title: "FortyGuard Hackathon ’26", project: "ThermalShift AI", text: "Built a thermal-aware GPU scheduler using FortyGuard data and OR-Tools CP-SAT; reduced modeled thermal exposure by **20.1% vs. First Available** in the summer historical replay while preserving **100% deadline satisfaction**." },
].map(entry => ({ ...entry, links: links(entry.project) }));

export const resumeSkills = [
  { title: "Languages", text: "Python, TypeScript, JavaScript, SQL" },
  { title: "ML & Systems", text: "Transformers, Distributed Training, Inference Serving, Gaussian Splatting, Robotics Kinematics" },
  { title: "Evaluation & Performance", text: "Retrieval & Evaluation, Benchmarking, Regression Analysis, Distributed Runtime Profiling" },
  { title: "Frameworks & Libraries", text: "FastAPI, Next.js, React, Three.js, LeRobot, NumPy, scikit-learn, Nerfstudio, Spark (Gaussian Splatting), Pytest" },
  { title: "Infrastructure & Tools", text: "Git/GitHub, GitHub Actions, Linux/WSL, REST APIs, GitHub Apps & Webhooks, SQLite, Vercel" },
];

export const resumeEducation = [
  { school: "Sanjay Ghodawat University", title: "B.Tech in Computer Science and Engineering", result: "CGPA 8.40/10.0, First Class with Distinction", when: "2020 – 2023", where: "Kolhapur, MH, India",
    note: "Relevant coursework: Machine Learning, Data Structures & Algorithms, Operating Systems, Computer Networks, Distributed Systems, Distributed & Parallel Computing, Database Management Systems." },
  { school: "Dr. D. Y. Patil Polytechnic", title: "Diploma in Computer Engineering", result: "MSBTE, First Class", when: "2017 – 2020", where: "Kolhapur, MH, India" },
];

export const resumeMore = [
  { title: "Leadership", text: "Led a 3-member B.Tech ML project (2022) using machine learning models for diabetes prediction and a CNN for brain-tumor image classification (**A+ grade**); led a 5-member team to **3rd place** in the Best Out of Waste competition (2019)." },
  { title: "Problem Solving", text: "Solved **200+ Data Structures & Algorithms problems** on LeetCode." },
  { title: "Languages", text: "English (Fluent), Hindi (Native), Marathi (Native), Marwari (Native), Sanskrit (Beginner)." },
];
