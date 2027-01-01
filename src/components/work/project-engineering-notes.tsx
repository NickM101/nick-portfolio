import type { ReactElement } from "react";
import type { ProjectFact } from "@/content/types";
import styles from "./project-detail.module.css";

interface ProjectEngineeringNotesProps {
  notes: readonly ProjectFact[];
  group: "digital" | "systems";
}

export function ProjectEngineeringNotes({ notes, group }: ProjectEngineeringNotesProps): ReactElement | null {
  if (notes.length === 0) return null;

  return (
    <section className={`shell ${styles.notes}`} aria-labelledby="project-engineering-notes">
      <div className={styles.notesHead}>
        <p className={styles.kicker}>Engineering notes</p>
        <h2 id="project-engineering-notes" className={styles.sectionTitle}>
          Decisions and trade-offs.
        </h2>
      </div>
      <div className={styles.notesGrid} data-group={group}>
        {notes.map((note, index) => (
          <article key={`${note.label}-${index}`} className={styles.noteCard}>
            <span className={styles.noteNum} aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className={styles.noteLabel}>{note.label}</h3>
            <p className={styles.noteText}>{note.value}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
