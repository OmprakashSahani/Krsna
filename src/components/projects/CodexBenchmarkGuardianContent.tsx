import {
  ProjectExternalLink,
  ProjectGlance,
  ProjectIntro,
  ProjectRailSection,
  ProjectStorySection,
} from "@/components/projects/ProjectPage";
import styles from "@/components/projects/project-page.module.css";

const external = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{label} ↗<span className="sr-only"> (opens in a new tab)</span></a>
);

const repository = "https://github.com/OmprakashSahani/codex-benchmark-guardian";
const liveDemo = "https://codex-benchmark-guardian.vercel.app";
const pullRequest = "https://github.com/OmprakashSahani/codex-benchmark-guardian/pull/20";

// Every figure is from the repository's README and its PR #20 evidence (December 2026).
export default function CodexBenchmarkGuardianContent() {
  return (
      <article className={styles.projectComposition} aria-labelledby="project-title">
        <ProjectIntro
          headingId="project-title"
          eyebrow="Project / Benchmark Engineering"
          title="Codex Benchmark Guardian"
          subtitle="Evidence-backed performance repair for pull requests"
          narration="project-codex-benchmark-guardian"
        >
          <p>Turns a pull-request performance regression into a bounded Codex repair task, then verifies the fix against protected benchmark evidence.</p>
        </ProjectIntro>

        {/* The same demo video as its Current work card. */}
        <figure className={styles.projectFigure}>
          <video
            src="/videos/projects/codex-benchmark-guardian/demo.mp4"
            poster="/images/projects/codex-benchmark-guardian-demo.webp"
            aria-label="Codex Benchmark Guardian OpenAI Build Week demo"
            controls
            playsInline
            preload="metadata"
          />
          <figcaption>OpenAI Build Week demo</figcaption>
        </figure>

        <ProjectGlance
          rows={[
            ["Problem", "A failing benchmark is only the start of a repair. An AI agent asked to “fix performance” can weaken the test, move the threshold or pick a lucky run, and then declare success."],
            ["Built", "A deterministic Python engine that compares benchmarks, classifies regressions and scores readiness, and then writes an immutable Repair Contract and a bounded Codex goal. A protected GitHub gate makes the final decision; a human approves the merge."],
            ["Result", "Real PR #20: a +135.21% latency regression (critical, readiness 70/100) was repaired to zero material regressions and Ready, 100/100, verified by the protected workflow. 162 Python tests pass."],
            ["Stack", "Python · FastAPI · Next.js 15 · TypeScript · Tailwind CSS · GitHub Actions"],
            ["Status", "Working prototype · live dashboard"],
          ]}
          links={<>
            {external(liveDemo, "Live demo")}
            {external(repository, "GitHub")}
            {external(pullRequest, "PR #20 proof")}
          </>}
        />

        <div className={styles.bodyGrid}>
          <div className={styles.narrative}>
            <ProjectStorySection headingId="problem-heading" title="The Problem">
              <p>When a pull request makes something slower, the fix needs more than new code. Someone has to keep the evidence, explain what regressed, limit what may change, and prove the result with an evaluator the fixer can’t edit. Left open-ended, an agent can “succeed” by changing the measurement instead of the code.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="approach-heading" title="Approach">
              <p>Python is the single source of truth for comparison, readiness and repair policy; the dashboard, API, CLI and Streamlit interface all call the same engine. Each analysis produces an immutable Repair Contract recording the evidence, the allowed and forbidden actions, the validation commands and the completion criteria. The Codex goal is generated from that contract:</p>
              <ul className={styles.storyList}>
                <li><strong>Repair needed:</strong> find the root cause, make the smallest fix, add regression tests, rerun the benchmark, and obtain fresh protected evidence.</li>
                <li><strong>No regression:</strong> verification only, with no speculative changes.</li>
              </ul>
            </ProjectStorySection>

            <ProjectStorySection headingId="limits-heading" title="What Codex May Not Do">
              <p>Lower thresholds, flip metric directions, edit benchmark evidence, choose a passing run, weaken the harness or tests, hard-code results, declare the PR Ready itself, or merge.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="evidence-heading" title="Evidence">
              <div className={styles.tableWrap}>
                <table className={styles.evidenceTable}>
                  <thead><tr><th scope="col">Stage</th><th scope="col">Result</th></tr></thead>
                  <tbody>
                    <tr><th scope="row">Regressed metric</th><td><code>pr_gate_generation_latency_ms</code></td></tr>
                    <tr><th scope="row">Change</th><td>+135.21% (threshold 25%)</td></tr>
                    <tr><th scope="row">Initial readiness</th><td>Needs Review · 70/100</td></tr>
                    <tr><th scope="row">After verified fix</th><td>Zero material regressions · Ready · 100/100</td></tr>
                  </tbody>
                </table>
              </div>
              <p>The evidence for both states is committed in the repository, so it can be replayed after the CI artifacts expire.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="boundaries-heading" title="Boundaries">
              <p>The dashboard defaults to a 10% threshold; the repository’s own PR gate uses 25%. The protected verifier decides benchmark readiness, and merging is always a human decision. The older YouTube video shows an earlier prototype; the live dashboard is the current version.</p>
            </ProjectStorySection>
          </div>

          <aside className={styles.projectRail} aria-label="Project facts">
            <ProjectRailSection headingId="links-heading" title="Links">
              <div className={styles.projectLinks}>
                <ProjectExternalLink href={liveDemo}>Live Demo</ProjectExternalLink>
                <ProjectExternalLink href={repository}>GitHub Repository</ProjectExternalLink>
                <ProjectExternalLink href={pullRequest}>PR #20 Proof</ProjectExternalLink>
              </div>
            </ProjectRailSection>

            <ProjectRailSection headingId="facts-heading" title="Project">
              <dl className={styles.facts}>
                <div><dt>Area</dt><dd>Benchmark Engineering</dd></div>
                <div><dt>Status</dt><dd>Working prototype</dd></div>
                <div><dt>Event</dt><dd>OpenAI Build Week 2026</dd></div>
              </dl>
            </ProjectRailSection>
            <ProjectRailSection headingId="tools-heading" title="Tools">
              <div className={styles.toolGroups}>
                <div>
                  <h5 className={styles.railLabel}>Core</h5>
                  <ul className={styles.railList}><li>Python</li><li>FastAPI</li></ul>
                </div>
                <div>
                  <h5 className={styles.railLabel}>Web</h5>
                  <ul className={styles.railList}><li>Next.js 15</li><li>TypeScript</li><li>Tailwind CSS</li></ul>
                </div>
                <div>
                  <h5 className={styles.railLabel}>Verification</h5>
                  <ul className={styles.railList}><li>GitHub Actions</li></ul>
                </div>
              </div>
            </ProjectRailSection>
          </aside>
        </div>
      </article>
  );
}
