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

export const resumeRole = "ML Engineer";
export const resumeSummary = "Robot-learning data tools, evaluation and search systems.";

export const resumeEducation = [
  { school: "Sanjay Ghodawat University", title: "B.Tech in Computer Science and Engineering", when: "2020 – 2023", where: "Kolhapur",
    points: [
      "CGPA 8.40/10, First Class with Distinction. Semester GPA rose from 7.06 to 8.75 over the final four semesters.",
      "Relevant coursework: Machine Learning, Intelligent Systems (A+), Theory of Computation (A+), Mathematics for Modern Computing (A+), Data Structures (A+), Computer Networks (A+), Distributed and Parallel Computing.",
      "Admitted to 11 MSc Data Science programs for 2023–24, including the Universities of Bristol, Bath, Southampton, Exeter and Leeds and Stevens Institute of Technology; did not enroll due to funding.",
    ] },
  { school: "Dr. D. Y. Patil Polytechnic", title: "Diploma in Computer Engineering (MSBTE)", when: "2017 – 2020", where: "Kolhapur", points: ["73.81%, First Class."] },
];

export const resumeProjects = [
  { title: "LeRobot State Atlas", status: "Jul 2026 – present",
    note: "Independent open-source project. The problem was suggested by Dream Machines (Zurich), and the tool was built with their feedback.",
    points: [
      "Built a coverage-analysis tool for dual-arm LeRobot datasets using URDF-based forward kinematics, tool trajectories and voxelized workspace coverage. Validated it on a **100-episode, 47,455-frame pilot**, and cut local export time by **12.4%** and peak memory by about **29.7 MiB**.",
      "Built an interactive web viewer with log-scale visit heatmaps, radius queries, rare-region episode search and synchronized trajectory playback.",
      "Added a Gaussian Splat view of the real workspace using Nerfstudio and the Spark renderer. A 466k-Gaussian reconstruction was reduced to a **250k-splat (about 3.8 MiB)** browser version that rendered at about **46 FPS** in local tests.",
    ] },
  { title: "ThermalShift AI", status: "FortyGuard Hackathon ’26",
    points: ["Built a thermal-aware GPU scheduler using FortyGuard data and OR-Tools CP-SAT. In a replay of historical summer data it cut modeled thermal exposure by **20.1%** compared with first-available scheduling, while meeting **100%** of deadlines."] },
  { title: "SearchEval Lab", status: "Jul 2026",
    points: ["Built a search evaluation framework comparing TF-IDF, BM25 and hybrid retrieval, with ranking metrics, weak-query analysis and regression checks."] },
  { title: "Codex Benchmark Guardian", status: "OpenAI Build Week 2026",
    points: ["Built a pull-request workflow that detects benchmark regressions and proposes a bounded Codex repair, which ships only after protected verification and human approval. Built with FastAPI and Next.js."] },
  { title: "EvidencePatch", status: "micro1 Frontier Engineering Challenge 2026, Top 50 applicant",
    points: ["Built an evidence-to-code workflow with deterministic provenance verification."] },
].map(entry => ({ ...entry, note: "note" in entry ? entry.note : undefined, links: links(entry.title) }));

export const resumeExperience = [
  { title: "Software Developer Intern", where: "Malleable Software Pvt. Ltd.", when: "Jan 2023 – Apr 2023",
    points: ["Improved the performance of the company’s production platform and enhanced its existing features."] },
  { title: "Web Developer and Designer Intern", where: "Wolfox Pvt. Ltd.", when: "Dec 2021 – Jan 2022",
    points: ["Designed and built responsive websites with HTML, CSS, Bootstrap and JavaScript."] },
];

export const resumeSkills = [
  { title: "Languages", text: "Python, TypeScript, JavaScript, SQL, HTML/CSS" },
  { title: "ML and robotics", text: "LeRobot, URDF forward kinematics, Gaussian Splatting (Nerfstudio, Spark), retrieval evaluation (TF-IDF, BM25, hybrid), scikit-learn, NumPy" },
  { title: "Systems and tools", text: "FastAPI, Next.js, React, Three.js, OR-Tools, Pytest, GitHub Actions, Linux, Vercel, SQLite" },
  { title: "Currently learning", text: "PyTorch, imitation learning (ACT), reinforcement learning (PPO)" },
];

export const resumeMore = [
  { title: "Problem solving", text: "Solved **200+ data structures and algorithms problems** on LeetCode." },
  { title: "Leadership", text: "Led a 3-member B.Tech ML project (2022) on diabetes-prediction models and CNN-based brain-tumor image classification; graded **A+**." },
  { title: "Languages", text: "English (fluent); Hindi, Marathi and Marwari (native)." },
];
