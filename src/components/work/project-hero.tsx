import type { CSSProperties, ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Project } from "@/content/types";
import { Reveal } from "@/components/ui/reveal";
import { Roll } from "@/components/ui/roll";
import { ProjectArt } from "./project-art";
import styles from "./project-detail.module.css";

const WAVE = [4, 6, 9, 14, 22, 30, 38, 28, 18, 24, 34, 42, 36, 26, 16, 9, 13, 19, 25, 17, 11, 7, 5, 4] as const;

interface ProjectHeroProps {
  project: Project;
  groupTitle: string;
  published: string;
}

function splitTitle(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return { lead: "", accent: title.trim() };
  const accent = words.pop() ?? "";
  return { lead: words.join(" "), accent };
}

export function ProjectHero({ project, groupTitle, published }: ProjectHeroProps): ReactElement {
  const { lead, accent } = splitTitle(project.title);

  return (
    <header className={styles.hero}>
      <div className={styles.aurora} aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className={`shell ${styles.heroInner}`}>
        <Link href="/work" className={styles.back}>
          <ArrowLeft size={14} aria-hidden />
          All work
        </Link>

        <p className={styles.tag} data-group={project.group}>
          <span className={styles.tagDot} aria-hidden />
          <span>{groupTitle}</span>
          <span className={styles.tagSep} aria-hidden>
            /
          </span>
          <span>{project.category}</span>
        </p>

        <h1 className={styles.title}>
          {lead ? <span className={styles.titleLine}>{lead}</span> : null}
          <span className={`${styles.titleLine} ${styles.titleHl}`}>{accent}</span>
        </h1>

        <div className={styles.wave} aria-hidden>
          {WAVE.map((height, index) => (
            <i key={`${height}-${index}`} style={{ "--h": `${height}px`, "--i": index } as CSSProperties} />
          ))}
        </div>

        <p className={styles.sub}>{project.summary}</p>

        <div className={styles.ctas}>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.btn} ${styles.btnDark}`}
            >
              <Roll>View live</Roll>
              <ArrowUpRight size={16} aria-hidden />
            </a>
          ) : null}
          {project.repoUrl ? (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.btn} ${styles.btnGhost}`}
            >
              <Roll>View code</Roll>
              <ArrowUpRight size={16} aria-hidden />
            </a>
          ) : null}
          <Link href="/contact" className={`${styles.btn} ${styles.btnGhost}`}>
            <Roll>Start a conversation</Roll>
          </Link>
        </div>
      </div>

      <div className={`shell ${styles.showcaseWrap}`}>
        <Reveal>
          <div className={styles.showcase}>
            <div className={styles.showcaseFrame}>
              {project.coverUrl ? (
                <Image
                  src={project.coverUrl}
                  alt={project.coverAlt || project.title}
                  fill
                  unoptimized
                  priority
                  sizes="(min-width: 1440px) 80rem, 100vw"
                  className="object-cover"
                />
              ) : (
                <ProjectArt kind={project.art} label={project.category} />
              )}
            </div>
            <div className={styles.showcaseBar}>
              <span className={styles.showcaseDot} data-group={project.group} aria-hidden />
              <span>{project.category}</span>
              <span className={styles.showcaseMeta}>
                {published ? `Published ${published}` : groupTitle}
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </header>
  );
}
