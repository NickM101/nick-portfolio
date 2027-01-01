"use client";

import { useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import type { Project } from "@/content/types";
import { ProjectArt } from "./project-art";
import styles from "./project-detail.module.css";

interface ProjectGalleryProps {
  project: Project;
  groupTitle: string;
}

interface DetailEntry {
  key: string;
  title: string;
  stat?: ReactNode;
  body: ReactNode;
}

export function ProjectGallery({ project, groupTitle }: ProjectGalleryProps): ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const [distance, setDistance] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = (): void => setPinned(desktop.matches && !reduced.matches);
    update();
    desktop.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const track = trackRef.current;
    if (!track) return;
    const measure = (): void => setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [pinned]);

  const entries: DetailEntry[] = [];

  entries.push({
    key: "media",
    title: project.title,
    stat: project.coverAlt || groupTitle,
    body: (
      <div className={styles.mediaWide}>
        <div className={styles.mediaWideInner}>
          {project.coverUrl ? (
            <Image
              src={project.coverUrl}
              alt={project.coverAlt || project.title}
              fill
              unoptimized
              sizes="(min-width: 1024px) 54rem, 78vw"
              className="object-cover"
            />
          ) : (
            <ProjectArt kind={project.art} label={project.category} />
          )}
        </div>
      </div>
    ),
  });

  if (project.facts.length > 0) {
    entries.push({
      key: "facts",
      title: "Scope and stack at a glance",
      stat: (
        <>
          <b>{String(project.facts.length).padStart(2, "0")}</b> defining details
        </>
      ),
      body: (
        <div className={styles.factsPlate}>
          {project.facts.map((fact) => (
            <div key={`${fact.label}-${fact.value}`} className={styles.factCard}>
              <span className={styles.factLabel}>{fact.label}</span>
              <span className={styles.factValue}>{fact.value}</span>
            </div>
          ))}
        </div>
      ),
    });
  }

  if (project.role || project.timeline || project.team) {
    entries.push({
      key: "scope",
      title: "Role, pace and team",
      stat: project.category,
      body: (
        <div className={styles.scopePlate}>
          {project.timeline ? (
            <div className={`${styles.scopeCard} ${styles.scopeCardSplit}`}>
              <span className={styles.factLabel}>Timeline</span>
              <span className={styles.scopeValue}>{project.timeline}</span>
            </div>
          ) : null}
          {project.role ? (
            <div className={styles.scopeCard}>
              <span className={styles.factLabel}>Role</span>
              <span className={styles.scopeValue}>{project.role}</span>
            </div>
          ) : null}
          {project.team ? (
            <div className={styles.scopeCard}>
              <span className={styles.factLabel}>Team</span>
              <span className={styles.scopeValue}>{project.team}</span>
            </div>
          ) : null}
        </div>
      ),
    });
  }

  if (project.tags.length > 0) {
    entries.push({
      key: "tags",
      title: "Tools and vocabulary",
      stat: (
        <>
          <b>{String(project.tags.length).padStart(2, "0")}</b> tools in the stack
        </>
      ),
      body: (
        <div className={styles.mediaTall}>
          <div className={styles.dictionaryIntro}>
            <span className={styles.dictionaryHead}>
              <span className={styles.dictionaryDot} aria-hidden />
              Project dictionary
            </span>
            <p>The tools and ideas that show up throughout this case study.</p>
          </div>
          <ul aria-label="Tools and vocabulary" className={styles.dictionaryList}>
            {project.tags.map((tag) => (
              <li key={tag} className={styles.dictionaryItem}>
                {tag}
                <span aria-hidden />
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }

  return (
    <section
      ref={sectionRef}
      className={`${styles.gallery} ${pinned ? "" : styles.galleryFlow}`}
      aria-labelledby="project-gallery"
      style={pinned ? { height: `calc(100svh + ${distance}px)` } : undefined}
    >
      <div className={styles.gallerySticky}>
        <motion.div
          ref={trackRef}
          role="group"
          aria-label="Project details"
          tabIndex={pinned ? undefined : 0}
          className={styles.galleryTrack}
          style={pinned ? { x } : undefined}
        >
          <div className={styles.panelIntro}>
            <p className={styles.kicker}>How it came together</p>
            <h2 id="project-gallery" className={styles.sectionTitle}>
              Inside the build.
            </h2>
            <p>{project.summary}</p>
            {pinned ? (
              <div className={styles.progress} aria-hidden>
                <motion.i style={{ scaleX: progress }} />
              </div>
            ) : null}
          </div>

          {entries.map((entry, index) => (
            <figure key={entry.key} className={styles.panel}>
              <div className={styles.plate}>{entry.body}</div>
              <figcaption className={styles.panelCaption}>
                <span className={styles.captionNum}>{String(index + 1).padStart(2, "0")}</span>
                <span>{entry.title}</span>
                {entry.stat ? <span className={styles.captionStat}>{entry.stat}</span> : null}
              </figcaption>
            </figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
