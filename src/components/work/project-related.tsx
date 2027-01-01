import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, Cpu, LayoutDashboard, Network } from "lucide-react";
import type { Project } from "@/content/types";
import { Roll } from "@/components/ui/roll";
import styles from "./project-detail.module.css";

const ART_ICON = {
  dashboard: LayoutDashboard,
  network: Network,
  device: Cpu,
} as const;

interface ProjectRelatedProps {
  related: readonly Project[];
  groupTitle: string;
}

export function ProjectRelated({ related, groupTitle }: ProjectRelatedProps): ReactElement | null {
  if (related.length === 0) return null;

  return (
    <section className={styles.more} aria-labelledby="related-work">
      <div className="shell">
        <div className={styles.moreHead}>
          <h2 id="related-work" className={styles.moreTitle}>
            More {groupTitle.toLowerCase()} work.
          </h2>
          <Link href="/work" className={styles.moreAll}>
            <Roll>All work</Roll>
            <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>

        <div className={styles.moreGrid}>
          {related.map((item) => {
            const Icon = ART_ICON[item.art];
            return (
              <Link key={item.slug} href={`/work/${item.slug}`} className={styles.moreCard}>
                <span className={styles.moreIcon} data-group={item.group} aria-hidden>
                  <Icon size={20} />
                </span>
                <span className={styles.moreBody}>
                  <strong>{item.title}</strong>
                  <span>{item.summary}</span>
                </span>
                <ArrowUpRight size={18} aria-hidden className={styles.moreArrow} />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
