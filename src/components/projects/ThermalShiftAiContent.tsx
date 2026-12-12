import Image from "next/image";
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

const repository = "https://github.com/OmprakashSahani/thermalshift-ai";
const liveDemo = "https://thermalshift-ai.onrender.com/";

// Every figure is from the repository's README: the predeclared FortyGuard historical replays (December 2026).
export default function ThermalShiftAiContent() {
  return (
      <article className={styles.projectComposition} aria-labelledby="project-title">
        <ProjectIntro
          headingId="project-title"
          eyebrow="Project / GPU Scheduling"
          title="ThermalShift AI"
          subtitle="Thermal-aware scheduling for distributed AI workloads"
          narration="project-thermalshift-ai"
        >
          <p>A GPU scheduler that moves flexible AI workloads across sites and hours to cut modeled heat exposure, using FortyGuard temperature data and OR-Tools CP-SAT.</p>
        </ProjectIntro>

        <figure className={styles.projectFigure}>
          <a href={liveDemo} target="_blank" rel="noopener noreferrer" aria-label="ThermalShift AI live demo (opens in a new tab)">
            <Image src="/images/projects/thermalshift-ai/live-demo.webp" alt="The ThermalShift AI live demo: historical evidence for thermal-aware GPU scheduling" width={1200} height={750} sizes="(max-width: 1080px) 100vw, 60vw" />
          </a>
          <figcaption>Live demo · historical evidence and Scenario Lab</figcaption>
        </figure>

        <ProjectGlance
          rows={[
            ["Problem", "Flexible AI jobs can often run at different sites and times, but schedulers choose by capacity and deadline and ignore how hot each site is."],
            ["Built", "A pipeline from FortyGuard ambient-temperature data to a site × hour thermal-stress grid, plus three schedulers compared under identical constraints, including an OR-Tools CP-SAT optimizer."],
            ["Result", "Predeclared summer replay: 13.26 vs 16.59 stress-hours, 20.1% lower than First Available and 18.4% lower than Capacity Only, with all 10 workloads scheduled and 100% of deadlines met."],
            ["Stack", "Python 3.12 · OR-Tools CP-SAT · FastAPI · Render"],
            ["Status", "FortyGuard Hackathon ’26 project · live demo"],
          ]}
          links={<>
            {external(liveDemo, "Live demo")}
            {external(repository, "GitHub")}
          </>}
        />

        <div className={styles.bodyGrid}>
          <div className={styles.narrative}>
            <ProjectStorySection headingId="approach-heading" title="Approach">
              <ol className={styles.storyList}>
                <li>Collect historical ambient temperatures from the FortyGuard Heatmap API (cached, with bounded polling and no synthetic fallback).</li>
                <li>Calibrate pooled P10/P90 references and convert temperature into a thermal-stress score from 0 to 1 for each site and hour.</li>
                <li>Schedule the same workloads with three policies: First Available, Capacity Only, and ThermalShift (CP-SAT: first schedule as many workloads as possible, then minimise thermal exposure).</li>
                <li>Compare them only when all three place the same workloads and meet the same deadlines.</li>
              </ol>
            </ProjectStorySection>

            <ProjectStorySection headingId="evidence-heading" title="Evidence">
              <div className={styles.tableWrap}>
                <table className={styles.evidenceTable}>
                  <thead><tr><th scope="col">Window</th><th scope="col">First Available</th><th scope="col">Capacity Only</th><th scope="col">ThermalShift</th></tr></thead>
                  <tbody>
                    <tr><th scope="row">Summer midday</th><td>16.592</td><td>16.253</td><td>13.262</td></tr>
                    <tr><th scope="row">Winter overnight</th><td>0.152</td><td>0.168</td><td>0.000</td></tr>
                  </tbody>
                </table>
              </div>
              <p>Stress-hours. Both windows were fixed before viewing their results.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="boundaries-heading" title="Boundaries">
              <p>ThermalShift reduces modeled ambient thermal exposure, not measured cooling energy, electricity, water or PUE. The four sites and 64-GPU capacities are modeled, not real facilities. The winter result reaches the model’s floor, which is not “100% savings”. The interactive Scenario Lab is a simulation, separate from the official evidence.</p>
            </ProjectStorySection>

            <figure className={styles.certificateFigure} data-narration-skip>
              <a href="/documents/projects/thermalshift-ai/fortyguard-hackathon-certificate.jpg" target="_blank" rel="noopener noreferrer" aria-label="FortyGuard Hackathon 2026 certificate (opens in a new tab)">
                <Image src="/images/projects/thermalshift-ai/fortyguard-hackathon-certificate.webp" alt="FortyGuard Hackathon 2026 certificate for Omprakash Sahani" width={1600} height={1132} sizes="(max-width: 1080px) 100vw, 420px" />
              </a>
              <figcaption>FortyGuard · Hackathon 2026</figcaption>
            </figure>
          </div>

          <aside className={styles.projectRail} aria-label="Project facts">
            <ProjectRailSection headingId="links-heading" title="Links">
              <div className={styles.projectLinks}>
                <ProjectExternalLink href={liveDemo}>Live Demo</ProjectExternalLink>
                <ProjectExternalLink href={repository}>GitHub Repository</ProjectExternalLink>
              </div>
            </ProjectRailSection>

            <ProjectRailSection headingId="facts-heading" title="Project">
              <dl className={styles.facts}>
                <div><dt>Area</dt><dd>GPU Scheduling</dd></div>
                <div><dt>Status</dt><dd>Hackathon project · live demo</dd></div>
                <div><dt>Event</dt><dd>FortyGuard Hackathon ’26</dd></div>
              </dl>
            </ProjectRailSection>
            <ProjectRailSection headingId="tools-heading" title="Tools">
              <div className={styles.toolGroups}>
                <div>
                  <h5 className={styles.railLabel}>Core</h5>
                  <ul className={styles.railList}><li>Python 3.12</li><li>OR-Tools CP-SAT</li></ul>
                </div>
                <div>
                  <h5 className={styles.railLabel}>Service</h5>
                  <ul className={styles.railList}><li>FastAPI</li><li>Render</li></ul>
                </div>
                <div>
                  <h5 className={styles.railLabel}>Data</h5>
                  <ul className={styles.railList}><li>FortyGuard Heatmap API</li></ul>
                </div>
              </div>
            </ProjectRailSection>
          </aside>
        </div>
      </article>
  );
}
