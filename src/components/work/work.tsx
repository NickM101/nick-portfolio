"use client";

import { memo, useMemo, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { Article, DisciplineGroup, DisciplineGroupId, Project } from "@/content/types";
import { pad } from "@/lib/motion";
import { Roll } from "../ui/roll";
import { ProjectArt } from "./project-art";

export type WorkFilter = "all" | DisciplineGroupId;

const ACCENT_TEXT: Record<DisciplineGroupId, string> = {
  digital: "text-ember",
  systems: "text-forest",
};

const ACCENT_DOT: Record<DisciplineGroupId, string> = {
  digital: "bg-ember",
  systems: "bg-forest",
};

const Tags = memo(function Tags({ tags }: { tags: readonly string[] }): ReactElement {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
          {tag}
        </li>
      ))}
    </ul>
  );
});

const Card = memo(function Card({ project, number }: { project: Project; number: string }): ReactElement {
  const href = `/work/${project.slug}`;
  const accent = ACCENT_TEXT[project.group];
  const dot = ACCENT_DOT[project.group];

  return (
    <article className="group border-b border-line first:border-t">
      <Link href={href} className="grid gap-5 py-8 md:grid-cols-[minmax(0,13rem)_1fr_auto] md:items-start md:gap-8">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl">
          <ProjectArt kind={project.art} label={`Case study ${number}`} />
        </div>

        <div className="min-w-0">
          <p className="label flex flex-wrap items-center gap-3 text-muted">
            <span className={`size-1.5 rounded-full ${dot}`} aria-hidden />
            <span className={accent}>{number}</span>
            <span>{project.category}</span>
          </p>
          <h3 className="font-display mt-2.5 text-[clamp(1.35rem,2vw,1.75rem)] leading-tight font-medium tracking-tight transition-colors duration-300 group-hover:text-ember">
            {project.title}
          </h3>
          <p className="mt-2 max-w-2xl text-[0.975rem] leading-relaxed text-muted">{project.summary}</p>
          <div className="mt-3">
            <Tags tags={project.tags} />
          </div>
        </div>

        <span
          aria-hidden
          className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors duration-300 group-hover:border-ink group-hover:bg-ink group-hover:text-paper md:inline-flex"
        >
          <ArrowUpRight size={16} />
        </span>
      </Link>
    </article>
  );
});

export function WorkSkeleton(): ReactElement {
  return (
    <div aria-hidden>
      <div className="mb-8 flex gap-6 border-b border-line pb-4">
        <span className="h-6 w-20 animate-pulse rounded bg-line" />
        <span className="h-6 w-16 animate-pulse rounded bg-line" />
        <span className="h-6 w-16 animate-pulse rounded bg-line" />
      </div>
      <div className="border-t border-line">
        {[0, 1].map((row) => (
          <div key={row} className="grid gap-5 border-b border-line py-8 md:grid-cols-[minmax(0,13rem)_1fr] md:gap-8">
            <span className="aspect-[16/10] w-full animate-pulse rounded-xl bg-line" />
            <div className="flex flex-col gap-3">
              <span className="h-3 w-32 animate-pulse rounded bg-line" />
              <span className="h-7 w-1/2 animate-pulse rounded bg-line" />
              <span className="h-4 w-full animate-pulse rounded bg-line" />
              <span className="h-4 w-2/3 animate-pulse rounded bg-line" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface WorkBrowserProps {
  projects: readonly Project[];
  groups: readonly DisciplineGroup[];
  articles: readonly Article[];
  /** Server-rendered page heading passed into the first slide. */
  heading: ReactNode;
  /** Driven by `?focus=` on the server so deep links and back/forward work. */
  filter: WorkFilter;
}

export function WorkBrowser({ projects, groups, articles, heading, filter }: WorkBrowserProps): ReactElement {
  const router = useRouter();
  const pathname = usePathname();

  const activeGroup = groups.find((group) => group.id === filter) ?? null;
  const filters = useMemo(
    () => [{ id: "all" as WorkFilter, label: "All work" }, ...groups.map((group) => ({ id: group.id as WorkFilter, label: group.heroTitle }))],
    [groups],
  );
  const counts = useMemo(() => {
    const map: Record<string, number> = { all: projects.length };
    for (const group of groups) {
      map[group.id] = projects.filter((project) => project.group === group.id).length;
    }
    return map;
  }, [projects, groups]);
  const numbered = useMemo(() => projects.map((project, index) => ({ project, number: pad(index) })), [projects]);
  const visible = numbered.filter(({ project }) => filter === "all" || project.group === filter);
  const related = activeGroup ? articles.filter((article) => article.group === activeGroup.id) : [];

  const changeFilter = (id: WorkFilter): void => {
    if (id === filter) return;
    router.replace(id === "all" ? pathname : `${pathname}?focus=${id}`, { scroll: false });
  };

  return (
    <div className="shell pt-24 pb-20 md:pt-28 md:pb-24">
      {heading}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-line">
        <div role="group" aria-label="Filter projects" className="flex flex-wrap items-center gap-x-6">
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => changeFilter(item.id)}
                className={`relative flex items-baseline gap-1.5 pb-3 text-sm transition-colors ${
                  active ? "font-medium text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
                <span className="label text-muted">{String(counts[item.id] ?? 0).padStart(2, "0")}</span>
                {active ? <span className="absolute inset-x-0 -bottom-px h-px bg-ink" /> : null}
              </button>
            );
          })}
        </div>
        <p className="label pb-3 text-muted">
          {String(visible.length).padStart(2, "0")} {visible.length === 1 ? "case study" : "case studies"}
        </p>
      </div>

      <div>
        {visible.map(({ project, number }) => (
          <Card key={project.id} project={project} number={number} />
        ))}
      </div>

      {related.length > 0 ? (
        <section aria-label="Related writing" className="mt-16">
          <div className="flex items-center justify-between gap-4">
            <h2 className="label text-muted">Related writing</h2>
            <Link href="/writing" className="group inline-flex items-center gap-1.5 text-sm font-medium">
              <Roll>All writing</Roll>
              <ArrowUpRight
                size={15}
                aria-hidden
                className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
          <ul className="mt-4 border-t border-line">
            {related.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/writing/${article.slug}`}
                  className="group flex items-baseline justify-between gap-4 border-b border-line py-4"
                >
                  <span>
                    <span className="block text-[0.975rem] font-medium transition-colors group-hover:text-ember">
                      {article.title}
                    </span>
                    <span className="mt-1 block max-w-2xl text-sm leading-relaxed text-muted">{article.excerpt}</span>
                  </span>
                  <span className="label shrink-0 text-muted">{article.readingMinutes} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
