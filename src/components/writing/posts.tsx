import type { ReactNode } from "react";
import Image from "next/image";
import { nowPaper } from "@/data/now";
import type { PostSlug } from "@/data/writing";
import styles from "./post.module.css";

// Every fact here comes from the matching case study; the boundaries are repeated with the numbers.
function Figures({ items, label }: { items: [string, string][]; label: string }) {
  return <dl className={styles.figures} aria-label={label}>
    {items.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
  </dl>;
}

function GenerationAndGovernance() {
  return <>
    <p>When a model reads new evidence and writes a code change in one step, several decisions hide inside that step: what the evidence says, whether it has the authority to change anything, which action to take, how to implement it, and how to check it. That makes a consequential change hard to audit. EvidencePatch is my attempt to pull those decisions apart.</p>

    <h4 data-contents>Fresh is not the same as actionable</h4>
    <p>The setting is maintenance of clinical-informatics and healthcare-software rules. A new medical study can be important without superseding the regulator or guideline that currently controls a rule. Recency, publication, authority and executable change pressure are separate properties, and newer evidence does not automatically authorize a software behavior change.</p>

    <h4 data-contents>The split</h4>
    <p>In the measured workflow, Codex reads a synthetic task containing evidence and a repository, and proposes a Clinical Change Contract. Deterministic governance, not the model, selects the final disposition: PATCH, NO_PATCH or ESCALATE. Only PATCH authorizes a separate patch stage. Every path ends with static provenance checks and a hidden behavior test, and a case counts as verified only if it passes every check.</p>

    <h4 data-contents>What the numbers say</h4>
    <p>The benchmark used gpt-5.6-sol on 12 synthetic medication-safety and clinical-software maintenance cases.</p>
    <Figures label="Measured result" items={[["Plain Codex", "11 / 12 verified"], ["EvidencePatch", "12 / 12 verified"], ["Codex calls", "12 → 21 (1.75×)"], ["Solver time", "595 s → 1,091 s (1.83×)"]]} />
    <p>So this is a reliability-versus-compute result, not a free win and not an equal-budget comparison. Twelve synthetic cases are not evidence of statistical significance, and they say nothing about clinical safety. The baseline&apos;s one failure was on <code>action_correct</code>; the public artifact does not keep the action it submitted, so I don&apos;t guess what it was.</p>

    <h4 data-contents>What I take from it</h4>
    <p>The lesson I keep is a design one: generation and governance do not have to be the same responsibility. The model does the reading and the implementing; the decision to act stays deterministic, inspectable and open to review.</p>
    <p>The public demonstration shows the other side of that. With a current authoritative source and later observational evidence playing different roles, EvidencePatch returned ESCALATE: human review required, the synthetic repository left unchanged, and all five provenance checks passing. Sometimes the right output is a well-justified &ldquo;not yet&rdquo;.</p>
    <p className={styles.boundary}>EvidencePatch does not make clinical decisions, and nothing here is medical advice. PATCH does not mean permission to deploy; PATCH and ESCALATE both require human review.</p>
  </>;
}

function MeasureSearchChanges() {
  return <>
    <p>Search systems change often: a new scoring function, a different method, a hybrid of two. Each change raises the same questions. Did it help? Which queries got worse? Did relevant documents move into the top results? What did it cost in latency? A handful of spot checks answers none of these reliably. SearchEval Lab is how I answer them with reproducible benchmark runs instead.</p>

    <h4 data-contents>Validate before you measure</h4>
    <p>A run starts from JSONL documents, queries and qrels, the relevance labels that connect queries to documents. Loading validates the schema and catches duplicate identifiers, missing references and empty datasets. If the labels are broken, every metric downstream is wrong, so this comes first.</p>

    <h4 data-contents>One interface, comparable runs</h4>
    <p>TF-IDF, BM25 and a hybrid of the two (normalized lexical scores combined) sit behind one search-engine interface. Each returns its top-K results, scored with Precision@K, Recall@K, MRR@K and NDCG@K, alongside query latency. Every run saves aggregate and per-query metrics with its latency, so it can be inspected later rather than remembered.</p>

    <h4 data-contents>Averages hide the queries that matter</h4>
    <p>A better mean can still hide queries that got worse. The Markdown reports surface weak queries directly, so a change is judged by where it fails as well as by its average.</p>

    <h4 data-contents>Regressions have two sides</h4>
    <p>Saved runs are compared against a baseline with configurable thresholds for quality drops and for latency increases. A method that ranks better but slows down past the threshold is still flagged. On the repository&apos;s small sample benchmark, the documented TF-IDF → BM25 comparison reads:</p>
    <Figures label="Sample comparison, TF-IDF to BM25" items={[["Precision@10", "+0.0100"], ["Recall@10", "+0.0500"], ["NDCG@10", "+0.0085"]]} />
    <p className={styles.boundary}>These sample results are illustrative and depend on the dataset, its relevance labels, K and the engine configuration; they are not production search-quality claims. The methods included are lexical and hybrid lexical baselines. Embedding-based and vector retrieval are not implemented; if they are added, they will have to earn their place on the same runs, against the same thresholds.</p>
  </>;
}

function WhereRobotDemonstrationsGo() {
  return <>
    <p>A robot dataset can hold thousands of frames. Rows of joint values don&apos;t show where the robot spends its time, which regions it rarely reaches, how demonstrations differ, or where more data might be useful. I wanted to see those patterns as space. That is what LeRobot State Atlas, which I am still developing, is for.</p>

    <h4 data-contents>From joint states to space</h4>
    <p>The pipeline loads selected LeRobot episodes and maps robot joint state through a compatible TRLC-DK1 follower URDF. Forward kinematics gives the motion of the left and right tools. Configurable arm-base transforms place both arms in shared workspace coordinates, and the workspace is then voxelized.</p>
    <p>From there I can look at tool-point visits, how many distinct episodes reach a region, local regions and full trajectories. Radius queries use exact distances between voxel centres.</p>

    <h4 data-contents>One validation run</h4>
    <p>On episodes 0 to 9, with 0.020 m voxels:</p>
    <Figures label="Validation run, episodes 0 to 9" items={[["Episodes", "10"], ["Dataset frames", "5,124"], ["Tool-point visits", "10,248"], ["Arm-specific occupied voxels", "1,224"]]} />
    <p>Each frame contributes one visit per arm, and occupied voxels are counted separately for each arm. These counts describe the selected episodes, not the whole dataset.</p>

    <h4 data-contents>Making it inspectable</h4>
    <p>Numbers alone don&apos;t make a dataset readable, so the atlas has static and interactive views: multi-episode aggregation, trajectory playback with timeline scrubbing, and episode-level exploration of uncommon space. A deterministic export feeds the Next.js viewer and live demo.</p>

    <h4 data-contents>What it is not, yet</h4>
    <p>The shared placement of the two arms is configurable; the 0.8 m baseline spacing is a visualization assumption, not calibrated geometry. The atlas is not a validated digital twin. I am now extending it toward reconstructed environment context with Gaussian Splatting, with viewing diagnostics, camera constraints and the calibration needed to relate the reconstructed scene to the robot workspace. That environment layer is in local development and not yet in the production demo.</p>
  </>;
}

function StartingMyFirstPaper() {
  return <>
    <p>Robot-learning datasets are usually described by size: how many episodes, how many hours, how many tasks. Those numbers say how much data there is. They don’t say where the robot actually went.</p>
    <p>That matters for imitation learning. A policy learns from demonstrations, so a part of the workspace that no demonstration visits is a place where the policy has nothing to copy. Two datasets with the same number of hours can cover very different amounts of space.</p>
    <p>So my first paper starts with a simple question: how much of its reachable workspace does an open dual-arm dataset actually cover, and does better coverage produce better policies?</p>

    <h4 data-contents>What I measured</h4>
    <p>I started with Dream Machines’ public dataset <code>actuator_unboxing_4h_diverse</code> on Hugging Face, recorded on a bimanual DK1 robot. Using LeRobot State Atlas, I:</p>
    <ul>
      <li>read the joint states from every frame (50 frames per second),</li>
      <li>used the robot’s URDF and forward kinematics to compute where each arm’s tool was in 3D,</li>
      <li>divided space into 2 cm cubes and counted which cubes each tool passed through, and in which episodes.</li>
    </ul>
    <p>This first pass uses the ten episodes in my demo export: 5,124 frames per arm.</p>
    <figure className={styles.figure}>
      <Image src="/images/writing/coverage-episodes-0-9.webp" width={1000} height={780} sizes="(max-width: 700px) 100vw, 640px"
        alt="LeRobot State Atlas, episodes 0 to 9: the 2 cm cubes both arms’ tools passed through, drawn in 3D above a grid and shaded by how many frames fell in each." />
      <figcaption>The coverage view in LeRobot State Atlas for these ten episodes: every 2 cm cube either arm’s tool passed through, shaded by visits (1 to 194 frames), shown at the measured 68.5 cm spacing.</figcaption>
    </figure>

    <h4 data-contents>What ten episodes show</h4>
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><tr><th scope="col"><span className="sr-only">Measure</span></th><th scope="col">Left arm</th><th scope="col">Right arm</th></tr></thead>
        <tbody>
          <tr><th scope="row">2 cm cubes visited</th><td>660</td><td>564</td></tr>
          <tr><th scope="row">Share of all frames spent in the busiest 10% of cubes</th><td>58%</td><td>47%</td></tr>
          <tr><th scope="row">Cubes seen in only one of the ten episodes</th><td>524 (79%)</td><td>409 (73%)</td></tr>
          <tr><th scope="row">Cubes seen in at least five of the ten episodes</th><td>13</td><td>15</td></tr>
          <tr><th scope="row">Frames spent in the single busiest cube</th><td>194</td><td>90</td></tr>
        </tbody>
      </table>
    </div>
    <p>Two patterns stand out:</p>
    <ul>
      <li><strong>Time is concentrated.</strong> On the left arm, more than half of all frames fall in a tenth of the visited space. That’s where the task happens: grasping, holding, placing.</li>
      <li><strong>Most of the space is visited once.</strong> About three-quarters of the cubes each arm passed through appear in a single episode only. A policy sees those regions once, in one context.</li>
    </ul>

    <h4 data-contents>What this does and doesn’t show yet</h4>
    <p>I want to be careful about what ten episodes can support.</p>
    <ul>
      <li><strong>There’s no denominator yet.</strong> I’ve counted the cubes the arms visited, not what fraction of the reachable workspace that is. Computing the reachable volume from the URDF is the next step. Until then, I can’t give a coverage percentage.</li>
      <li><strong>Ten episodes is a small slice of a larger dataset.</strong> More episodes will fill in more cubes. The question is how fast, and whether some regions stay rare however much data is added.</li>
      <li><strong>Frames aren’t diversity.</strong> A cube where the arm moved slowly collects many frames without adding variety.</li>
      <li><strong>The two arms’ relative position is provisional.</strong> The export places the arm bases 0.8 m apart, but Dream Machines measured the spacing on their robot cell as 68.5 cm, and the arms’ orientation and height aren’t calibrated yet. This changes where the two arms sit relative to each other, not the per-arm counts above, because each arm’s cubes are counted relative to its own base.</li>
    </ul>

    <h4 data-contents>What comes next</h4>
    <ol>
      <li>Run the same measurement on the full dataset, and on other open dual-arm datasets.</li>
      <li>Compute each robot’s reachable workspace, so coverage becomes a real percentage.</li>
      <li>Test the main question in simulation: train ACT policies on training sets of equal size but different coverage, and compare how often they succeed (3 seeds, 50 rollouts each).</li>
    </ol>
    <p>I’m aiming for an ICRA 2027 workshop paper and an arXiv preprint, and I’ll post the results here as they come in, including the ones that don’t work out.</p>
    <p className={styles.boundary}>Thanks to Dream Machines for publishing their data openly. This analysis uses only that public dataset.</p>
  </>;
}

function ReadingLocoFormer() {
  return <>
    <p>I’m reading <cite>{nowPaper.title}</cite> by {nowPaper.authors} ({nowPaper.venue}). My background is computer science, not robotics, so these notes explain it through ideas I already knew: caches, buffers and context switches.</p>

    <h4 data-contents>The problem: robot controllers with very short memory</h4>
    <p>Most learned walking controllers decide each action from a few hundred milliseconds of recent history. That’s enough when a policy is trained for one robot. It isn’t enough to work out which robot you are: how long your legs are, whether a motor has failed, whether someone added weight.</p>
    <p>In software terms, it’s like a program that only sees the last few instructions it ran. It can react, but it can’t learn from what happened a few seconds earlier.</p>

    <h4 data-contents>The idea: much longer memory, kept across attempts</h4>
    <p>LocoFormer makes two changes:</p>
    <ol>
      <li><strong>Train on a huge variety of robots.</strong> The policy is trained with reinforcement learning (PPO) in simulation on procedurally generated bipeds and quadrupeds, legged and wheeled, with physical properties randomised far more than usual. To succeed, it has to work out what body it’s in from experience.</li>
      <li><strong>Extend the memory by orders of magnitude, across attempts.</strong> Each training episode contains several trials, and memory carries over from one trial to the next. If the robot falls, the next attempt can use what went wrong.</li>
    </ol>
    <p>The second change is the one that caught my attention. It’s like a process that keeps its working state across a restart instead of starting cold.</p>

    <h4 data-contents>How the memory works: a cache with a fixed size</h4>
    <p>Attention over a long history is expensive: its cost grows with the square of the context length, and at 50 control steps per second the history grows quickly. LocoFormer uses a Transformer-XL backbone to keep this manageable:</p>
    <ul>
      <li>The history is split into fixed-length segments.</li>
      <li>When processing the current segment, the model also attends to a cached copy of the previous segment. That cache is read-only during training: no gradients flow back into it.</li>
      <li>Each layer can reach one segment further back, so effective memory grows with layers × segment length. The paper’s example: 6 layers with 128-step segments gives up to 896 timesteps, about 18 seconds at 50 Hz.</li>
    </ul>
    <p>At deployment, a KV cache keeps only the most recent stretch of history (2 × segment length − 1 timesteps), so each new step costs time in proportion to the history length instead of its square.</p>
    <p>To me this looks like a familiar systems pattern: a bounded ring buffer of recent state, plus a layered design that lets information from beyond the buffer still have an effect.</p>

    <h4 data-contents>What it achieves</h4>
    <ul>
      <li><strong>Unseen robots in simulation:</strong> across 10 robots it was never trained on, LocoFormer scored 0.96 zero-shot and 0.98 after a 5-second adaptation window. For comparison: a specialist policy trained on each robot 0.99, a shorter-memory policy given the robot’s kinematics 0.78, and a GRU policy 0.37.</li>
      <li><strong>Real robots, situations it never trained on:</strong> with a knee locked, a quadruped walked on three legs after 2–3 seconds. With its lower legs removed, it found a new gait after 7–8 seconds. As an unstable biped with no ankle joint, it fell on the first trial and walked stably by the third, using memory of the failed attempts.</li>
      <li><strong>Cost:</strong> training took about 500 times the compute of a single-robot policy, but across 100,000 robots, so the cost per robot is much lower.</li>
    </ul>

    <h4 data-contents>The questions I’m taking from it</h4>
    <p>This is the basis for my second research question: how much memory does a robot policy need to adapt?</p>
    <ul>
      <li>How does adaptation improve as the cache grows: is it steady, or are there thresholds?</li>
      <li>What does the memory cost at real-time control rates, in latency and in GPU memory?</li>
      <li>Could a smaller buffer plus a compressed summary of older history keep most of the benefit?</li>
    </ul>
    <p>These are systems questions as much as learning questions, which is why this paper appeals to me as a software engineer. I’ll write more once I start running experiments.</p>
    <p className={styles.paperLink} data-narration-skip>Paper: <a href={nowPaper.href} target="_blank" rel="noopener noreferrer">arXiv 2509.23745 ↗<span className="sr-only"> (opens in a new tab)</span></a></p>
  </>;
}

export const postBodies: Record<PostSlug, () => ReactNode> = {
  "starting-my-first-paper": StartingMyFirstPaper,
  "reading-locoformer": ReadingLocoFormer,
  "generation-and-governance": GenerationAndGovernance,
  "measure-search-changes": MeasureSearchChanges,
  "where-robot-demonstrations-go": WhereRobotDemonstrationsGo,
};
