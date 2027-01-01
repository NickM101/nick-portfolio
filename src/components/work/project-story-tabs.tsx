"use client";

import { useState, type CSSProperties, type ReactElement } from "react";
import type { ProjectFact } from "@/content/types";
import styles from "./project-detail.module.css";

interface ProjectStoryTabsProps {
  outline: readonly ProjectFact[];
  role: string;
  category: string;
  group: "digital" | "systems";
  factsCount: number;
  tagsCount: number;
}

export function ProjectStoryTabs({
  outline,
  role,
  category,
  group,
  factsCount,
  tagsCount,
}: ProjectStoryTabsProps): ReactElement | null {
  const [active, setActive] = useState(0);

  if (outline.length === 0) return null;

  const current = outline[Math.min(active, outline.length - 1)];
  const activeIndex = Math.min(active, outline.length - 1);

  return (
    <section className={`shell ${styles.story}`} aria-labelledby="project-story">
      <div className={styles.storyHead}>
        <div>
          <p className={styles.kicker}>The story</p>
          <h2 id="project-story" className={styles.sectionTitle}>
            How the work took shape.
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Case study chapters"
          className={styles.seg}
          style={{ "--count": outline.length, "--active": activeIndex } as CSSProperties}
        >
          <span className={styles.segThumb} aria-hidden />
          {outline.map((step, index) => (
            <button
              key={`${step.label}-${index}`}
              id={`story-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={activeIndex === index}
              aria-controls={`story-panel-${index}`}
              tabIndex={activeIndex === index ? 0 : -1}
              className={styles.segButton}
              onClick={() => setActive(index)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
                event.preventDefault();
                const direction = event.key === "ArrowRight" ? 1 : -1;
                const next = (activeIndex + direction + outline.length) % outline.length;
                setActive(next);
                document.getElementById(`story-tab-${next}`)?.focus();
              }}
            >
              {step.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.storyCard}>
        <div className={styles.storyBar}>
          <span className={styles.storyRec}>
            <i aria-hidden />
            Case study notes
          </span>
          <span className={styles.storyChip} data-group={group}>
            {role ? `Led by ${role}` : category}
          </span>
        </div>

        <div
          key={activeIndex}
          id={`story-panel-${activeIndex}`}
          role="tabpanel"
          aria-labelledby={`story-tab-${activeIndex}`}
          tabIndex={0}
          className={styles.storyText}
        >
          <span className={styles.storyIndex} aria-hidden>
            {String(activeIndex + 1).padStart(2, "0")}
          </span>
          {current.value}
        </div>

        <div className={styles.storyMeta}>
          <span>
            <b>{String(activeIndex + 1).padStart(2, "0")}</b> of <b>{String(outline.length).padStart(2, "0")}</b>{" "}
            chapters
          </span>
          {factsCount > 0 ? (
            <span>
              <b>{String(factsCount).padStart(2, "0")}</b> facts at a glance
            </span>
          ) : null}
          {tagsCount > 0 ? (
            <span>
              <b>{String(tagsCount).padStart(2, "0")}</b> tools in the stack
            </span>
          ) : null}
        </div>
      </div>
    </section>
  );
}
