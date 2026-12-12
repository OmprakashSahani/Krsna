import {
  ProjectExternalLink,
  ProjectGlance,
  ProjectIntro,
  ProjectRailSection,
  ProjectStorySection,
} from "@/components/projects/ProjectPage";
import { ProjectResearchCallout } from "@/components/projects/ProjectResearchCallout";
import styles from "@/components/projects/project-page.module.css";
import localStyles from "./lerobot-state-atlas.module.css";

export default function LeRobotStateAtlasContent({ onNavigate }: { onNavigate?: (href: string) => void }) {
  return (
      <article className={styles.projectComposition} aria-labelledby="project-title">
        <div className={localStyles.introLayout}>
          <ProjectIntro
            headingId="project-title"
            eyebrow="Project / Robot Learning"
            title="LeRobot State Atlas"
            subtitle="Robot Workspace Intelligence"
            narration="project-lerobot-state-atlas"
          >
            <p>LeRobot State Atlas is a robotics-data analysis and visualization project I am developing to understand how recorded robot demonstrations occupy physical workspace.</p>
            <p>It converts robot state trajectories into end-effector motion and spatial coverage so repeated, sparse, and unusual regions can be inspected.</p>
          </ProjectIntro>

          <figure className={localStyles.introMedia}>
            <video
              src="/videos/projects/lerobot-state-atlas/gaussian-splat-demo.mp4"
              aria-label="Gaussian Splat workspace reconstruction demo"
              controls
              playsInline
              preload="metadata"
            />
            <figcaption>Gaussian Splat · Workspace Reconstruction</figcaption>
          </figure>
        </div>

        <ProjectGlance
          rows={[
            ["Problem", "Robot datasets are described by episodes and hours, not by where the robot actually went, so rarely visited regions stay hidden."],
            ["Built", "A forward-kinematics pipeline from LeRobot joint states to dual-arm tool trajectories and 2 cm voxel coverage, with a web viewer, trajectory playback and uncommon-space analysis."],
            ["Result", "Episodes 0–9: 5,124 frames and 1,224 arm-specific occupied voxels. The busiest 10% of voxels hold 58% (left) and 47% (right) of frames, and about three-quarters of visited voxels appear in only one episode."],
            ["Stack", "Python · LeRobot · PyTorch · Next.js · Three.js"],
            ["Status", "Active development · basis of my first paper · Apache-2.0"],
          ]}
          links={<>
            <a href="https://lerobot-state-atlas.vercel.app" target="_blank" rel="noopener noreferrer">Live demo ↗<span className="sr-only"> (opens in a new tab)</span></a>
            <a href="https://github.com/OmprakashSahani/lerobot-state-atlas" target="_blank" rel="noopener noreferrer">GitHub ↗<span className="sr-only"> (opens in a new tab)</span></a>
          </>}
        />

        <ProjectResearchCallout onNavigate={onNavigate} />

        <div className={styles.bodyGrid}>
          <div className={styles.narrative}>
            <ProjectStorySection headingId="overview-heading" title="Overview">
              <p>LeRobot State Atlas is a robotics-data analysis and visualization project I am developing to understand how recorded robot demonstrations occupy physical workspace. It converts robot state trajectories into end-effector motion, aggregates them into spatial coverage, and makes it easier to inspect repeated, sparse, and unusual regions across demonstrations.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="problem-heading" title="The Problem">
              <p>Robot datasets can contain thousands of frames, but raw trajectories alone do not make it obvious where the robot spends most of its time, which areas are rarely reached, how demonstrations differ, or where additional data may be useful. I wanted a way to inspect those patterns spatially instead of treating the dataset only as rows of state values.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="approach-heading" title="Approach">
              <p>The pipeline loads selected LeRobot episodes and maps robot joint state through a compatible TRLC-DK1 follower URDF. Forward kinematics computes the left and right tool motion. Configurable arm-base transforms place the two arms in shared workspace coordinates before the workspace is voxelized.</p>
              <p>From there, I analyze tool-point visits, distinct-episode coverage, local spatial regions, and trajectories. Radius queries use exact distances between voxel centres. The shared placement is configurable; it does not establish calibrated physical geometry.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="built-heading" title="What I Built">
              <p>I implemented the dataset inspection and processing workflow, a forward-kinematics workspace pipeline, and static and interactive workspace visualizations. I added bounded multi-episode aggregation, voxel-centred radius queries, trajectory playback and timeline scrubbing, and episode-level uncommon-space exploration. Deterministic browser-data export supports a Next.js web viewer and live demo. I also developed Gaussian environment viewing and diagnostics for local development; that environment layer is not yet available in the production demo.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="evidence-heading" title="Evidence">
              <p>A validation run on selected episodes 0 through 9 produced:</p>
              <dl className={styles.metrics}>
                <div><dt>Episodes</dt><dd>10</dd></div>
                <div><dt>Dataset frames</dt><dd>5,124</dd></div>
                <div><dt>Tool-point visits</dt><dd>10,248</dd></div>
                <div><dt>Arm-specific occupied voxels</dt><dd>1,224</dd></div>
              </dl>
              <p className={localStyles.evidenceNote}>Validation uses a 0.020 m voxel size.</p>
              <p className={localStyles.evidenceNote}>These counts describe the selected validation episodes, not the entire source dataset. Each frame contributes one tool-point visit per arm; occupied voxels are counted separately for each arm.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="current-work-heading" title="Current Work">
              <p>State Atlas is the measurement tool for my first paper: how much of the reachable workspace open dual-arm datasets cover, and whether higher coverage trains better policies. Next, I’m adding reachable-workspace estimates from the URDF so coverage can be reported as a percentage. Gaussian Splat scene work continues as a side track.</p>
            </ProjectStorySection>

            <ProjectStorySection headingId="boundaries-heading" title="Boundaries">
              <p>The export places the arm bases 0.8 m apart; the spacing measured on Dream Machines’ robot cell is 68.5 cm, and arm orientation and height are not yet calibrated. Per-arm counts are unaffected because each arm’s voxels are counted relative to its own base. Environment reconstruction and robot-to-environment registration are still in progress; this is not a validated digital twin. The counts cover ten selected episodes, not the full dataset.</p>
            </ProjectStorySection>
          </div>

          <aside className={styles.projectRail} aria-label="Project facts">
            <ProjectRailSection headingId="links-heading" title="Links">
              <div className={styles.projectLinks}>
                <ProjectExternalLink href="https://github.com/OmprakashSahani/lerobot-state-atlas">GitHub Repository</ProjectExternalLink>
                <ProjectExternalLink href="https://lerobot-state-atlas.vercel.app">Live Demo</ProjectExternalLink>
              </div>
            </ProjectRailSection>

            <ProjectRailSection headingId="facts-heading" title="Project">
              <dl className={styles.facts}>
                <div><dt>Area</dt><dd>Robot Learning · ML Systems</dd></div>
                <div><dt>Status</dt><dd>Active development</dd></div>
                <div><dt>License</dt><dd>Apache-2.0</dd></div>
              </dl>
            </ProjectRailSection>

            <ProjectRailSection headingId="features-heading" title="Features">
              <ul className={styles.railList}>
                <li>Dataset inspection</li>
                <li>Forward kinematics</li>
                <li>Dual-arm workspace coverage</li>
                <li>Multi-episode aggregation</li>
                <li>Trajectory playback</li>
                <li>Exact spatial queries</li>
                <li>Uncommon-space analysis</li>
                <li>Gaussian environment viewing <span className={localStyles.developmentNote}>(development)</span></li>
              </ul>
            </ProjectRailSection>

            <ProjectRailSection headingId="tools-heading" title="Tools">
              <div className={styles.toolGroups}>
                <div>
                  <h5 className={styles.railLabel}>Core</h5>
                  <ul className={styles.railList}><li>Python</li><li>LeRobot</li><li>PyTorch</li><li>Plotly</li></ul>
                </div>
                <div>
                  <h5 className={styles.railLabel}>Web</h5>
                  <ul className={styles.railList}><li>Next.js</li><li>React</li><li>Three.js</li><li>React Three Fiber</li></ul>
                </div>
                <div className={localStyles.environmentTools}>
                  <h5 className={styles.railLabel}>Environment</h5>
                  <ul className={styles.railList}><li>Spark / Gaussian Splat</li></ul>
                </div>
              </div>
            </ProjectRailSection>

            <ProjectRailSection headingId="workflow-heading" title="Development Workflow" className={localStyles.workflow}>
              <dl className={styles.facts}>
                <div><dt>Codex</dt><dd>GPT-6 Astra · High</dd></div>
                <div><dt>ChatGPT</dt><dd>GPT-5.6 Sol</dd></div>
                <div><dt>Claude</dt><dd>Opus 5.5</dd></div>
              </dl>
              <p className={localStyles.guidanceNote}>AI-assisted development (Codex, ChatGPT, Claude). I review, test and commit every change.</p>
            </ProjectRailSection>

            <ProjectRailSection headingId="guidance-heading" title="Context" className={localStyles.guidance}>
              <p className={localStyles.guideName}>Dream Machines (Zurich)</p>
              <p className={localStyles.guidanceNote}>The idea came from Dream Machines, who suggested a 3D map of the robot states a dataset visits. Built independently on their public dataset and robot URDF. Not an official Dream Machines project.</p>
            </ProjectRailSection>
          </aside>
        </div>
      </article>
  );
}
