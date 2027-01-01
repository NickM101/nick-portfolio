import type { ReactElement } from "react";
import type { ProjectFact } from "@/content/types";
import styles from "./project-detail.module.css";

interface ProjectFaqProps {
  outline: readonly ProjectFact[];
  category: string;
  group: "digital" | "systems";
  groupTitle: string;
  timeline: string;
  email: string;
}

export function ProjectFaq({
  outline,
  category,
  group,
  groupTitle,
  timeline,
  email,
}: ProjectFaqProps): ReactElement | null {
  if (outline.length === 0) return null;

  return (
    <section className={styles.faq} aria-labelledby="project-questions">
      <div className="shell">
        <div className={styles.faqHead}>
          <h2 id="project-questions" className={styles.faqTitle}>
            The short version.
          </h2>
          <p className={styles.faqIntro}>
            The brief, without the long read. Still curious?{" "}
            <a href={`mailto:${email}`}>Email me</a> or{" "}
            <a href="/contact">start a conversation</a>.
          </p>
        </div>

        <div className={styles.faqGroup}>
          <h3 className={styles.faqApp} data-group={group}>
            <span className={styles.faqAppIcon} aria-hidden>
              {groupTitle.slice(0, 1)}
            </span>
            <span>
              {category}
              <small>
                {groupTitle}
                {timeline ? ` · ${timeline}` : ""}
              </small>
            </span>
          </h3>

          <div>
            {outline.map((step, index) => (
              <details
                key={`${step.label}-${index}`}
                className={styles.faqItem}
                data-group={group}
                open={index === 0}
              >
                <summary>{step.label}</summary>
                <div className={styles.faqAnswer}>
                  <p>{step.value}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
