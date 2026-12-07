import type { ReactNode } from "react";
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

export const postBodies: Record<PostSlug, () => ReactNode> = {
  "generation-and-governance": GenerationAndGovernance,
  "measure-search-changes": MeasureSearchChanges,
  "where-robot-demonstrations-go": WhereRobotDemonstrationsGo,
};
