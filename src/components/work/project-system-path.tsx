import type { ReactElement } from "react";
import type { ProjectFact } from "@/content/types";
import styles from "./project-detail.module.css";

interface ProjectSystemPathProps {
  steps: readonly ProjectFact[];
  group: "digital" | "systems";
}

export function ProjectSystemPath({ steps, group }: ProjectSystemPathProps): ReactElement | null {
  if (steps.length === 0) return null;

  return (
    <section className={`shell ${styles.systemPath}`} aria-labelledby="project-system-path">
      <div className={styles.pathHead}>
        <p className={styles.kicker}>The system path</p>
        <h2 id="project-system-path" className={styles.sectionTitle}>
          How it fits together.
        </h2>
      </div>
      <ol className={styles.pathList} data-group={group}>
        {steps.map((step, index) => (
          <li key={`${step.label}-${index}`} className={styles.pathStep}>
            <span className={styles.pathNum} aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className={styles.pathLabel}>{step.label}</h3>
              <p className={styles.pathText}>{step.value}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
