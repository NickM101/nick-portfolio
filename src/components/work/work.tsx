"use client";

import { memo, useMemo, type ReactElement } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Article, DisciplineGroup, DisciplineGroupId, Project } from "@/content/types";
import { EASE_OUT, pad } from "@/lib/motion";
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

interface CardProps {
  project: Project;
  number: string;
  /** Full-width editorial card; otherwise a compact half-width tile. */
  featured?: boolean;
  /** Mirrors the featured layout so stacked cards alternate sides. */
  flipped?: boolean;
}

const Tags = memo(function Tags({ tags }: { tags: readonly string[] }): ReactElement {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li
          key={tag}
          className="rounded-full bg-paper px-3.5 py-1.5 text-sm text-ink/80 shadow-[inset_0_0_0_1px_var(--color-line)]"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
});

const Card = memo(function Card({ project, number, featured = false, flipped = false }: CardProps): ReactElement {
  const href = `/work/${project.slug}`;
  const accent = ACCENT_TEXT[project.group];
  const dot = ACCENT_DOT[project.group];

  const kicker = (
    <p className="label flex flex-wrap items-center gap-3 text-muted">
      <span className={`size-2 rounded-full ${dot}`} aria-hidden />
      <span className={accent}>{number}</span>
      <span>{project.category}</span>
    </p>
  );

  const cta = (
    <Link
      href={href}
      aria-label={`View case study: ${project.title}`}
      className="mt-auto inline-flex items-center gap-3 self-start pt-8 font-medium"
    >
      <span className="border-b border-current pb-0.5">View case study</span>
      <span className="grid size-10 place-items-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-expo group-hover:rotate-45">
        <ArrowUpRight size={18} aria-hidden />
      </span>
    </Link>
  );

  if (featured) {
    return (
      <article className="group overflow-hidden rounded-[2rem] bg-card shadow-[inset_0_0_0_1px_var(--color-line)]">
        <div className="grid lg:grid-cols-12">
          <Link
            href={href}
            tabIndex={-1}
            aria-hidden
            className={`relative block aspect-[4/3] overflow-hidden lg:col-span-7 lg:aspect-auto ${flipped ? "lg:order-2" : ""}`}
          >
            <ProjectArt kind={project.art} label={`Case study ${number}`} />
            <span className="absolute right-5 bottom-5 grid size-14 scale-75 place-items-center rounded-full bg-paper text-ink opacity-0 transition-all duration-500 ease-out-expo group-hover:scale-100 group-hover:opacity-100">
              <ArrowUpRight size={22} />
            </span>
          </Link>
          <div className={`flex flex-col p-7 md:p-10 lg:col-span-5 ${flipped ? "lg:order-1" : ""}`}>
            {kicker}
            <h3 className="display mt-5 text-balance text-[clamp(2.4rem,4vw,3.6rem)]">
              <Link href={href} className="transition-colors duration-300 group-hover:text-ember">
                {project.title}
              </Link>
            </h3>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{project.summary}</p>
            <div className="mt-6">
              <Tags tags={project.tags} />
            </div>
            {cta}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-card shadow-[inset_0_0_0_1px_var(--color-line)]">
      <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-[16/10] overflow-hidden">
        <ProjectArt kind={project.art} label={`Case study ${number}`} />
        <span className="absolute right-5 bottom-5 grid size-12 scale-75 place-items-center rounded-full bg-paper text-ink opacity-0 transition-all duration-500 ease-out-expo group-hover:scale-100 group-hover:opacity-100">
          <ArrowUpRight size={20} />
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-7 md:p-8">
        {kicker}
        <h3 className="display mt-4 text-[clamp(2rem,2.6vw,2.5rem)]">
          <Link href={href} className="transition-colors duration-300 group-hover:text-ember">
            {project.title}
          </Link>
        </h3>
        <p className="mt-4 leading-relaxed text-muted">{project.summary}</p>
        <div className="mt-5">
          <Tags tags={project.tags} />
        </div>
        {cta}
      </div>
    </article>
  );
});

export function WorkSkeleton(): ReactElement {
  return (
    <div aria-hidden>
      <div className="mb-10 flex items-end justify-between gap-8 border-b border-ink/15 pb-4 md:mb-14">
        <div className="flex gap-8">
          <span className="h-8 w-28 animate-pulse rounded bg-line" />
          <span className="h-8 w-20 animate-pulse rounded bg-line" />
          <span className="h-8 w-20 animate-pulse rounded bg-line" />
        </div>
        <span className="h-3 w-24 animate-pulse rounded bg-line" />
      </div>
      <div className="grid overflow-hidden rounded-[2rem] bg-card shadow-[inset_0_0_0_1px_var(--color-line)] lg:grid-cols-12">
        <div className="aspect-[4/3] animate-pulse bg-line lg:col-span-7 lg:aspect-auto" />
        <div className="flex flex-col gap-4 p-7 lg:col-span-5 md:p-10">
          <span className="h-3 w-32 animate-pulse rounded bg-line" />
          <span className="h-12 w-3/4 animate-pulse rounded bg-line" />
          <span className="h-4 w-full animate-pulse rounded bg-line" />
          <span className="h-4 w-2/3 animate-pulse rounded bg-line" />
          <span className="mt-4 h-10 w-40 animate-pulse rounded-full bg-line" />
        </div>
      </div>
    </div>
  );
}

interface WorkBrowserProps {
  projects: readonly Project[];
  groups: readonly DisciplineGroup[];
  articles: readonly Article[];
  /** Driven by `?focus=` on the server so deep links and back/forward work. */
  filter: WorkFilter;
}

export function WorkBrowser({ projects, groups, articles, filter }: WorkBrowserProps): ReactElement {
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

  const stacked = visible.length <= 2;
  const [lead, ...rest] = visible;

  return (
    <>
      <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-ink/15 md:mb-14">
        <div role="group" aria-label="Filter projects" className="flex flex-wrap items-center gap-x-5 md:gap-x-8">
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => changeFilter(item.id)}
                className={`relative flex items-baseline gap-2 pb-4 transition-colors ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <span className="display text-xl md:text-[1.75rem]">{item.label}</span>
                <span className={`label ${active ? "opacity-70" : "opacity-50"}`}>
                  {String(counts[item.id] ?? 0).padStart(2, "0")}
                </span>
                {active ? (
                  <motion.span
                    layoutId="work-filter"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-ember"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
        <p className="label pb-4 text-muted">
          {String(visible.length).padStart(2, "0")} {visible.length === 1 ? "case study" : "case studies"}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={filter}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="flex flex-col gap-5 md:gap-6"
        >
          {stacked
            ? visible.map(({ project, number }, index) => (
                <Card key={project.slug} project={project} number={number} featured flipped={index % 2 === 1} />
              ))
            : lead && (
                <>
                  <Card project={lead.project} number={lead.number} featured />
                  {rest.length > 0 ? (
                    <div className="grid gap-5 md:grid-cols-2 md:gap-6">
                      {rest.map(({ project, number }) => (
                        <Card key={project.slug} project={project} number={number} />
                      ))}
                    </div>
                  ) : null}
                </>
              )}
        </motion.div>
      </AnimatePresence>

      {related.length > 0 ? (
        <div className="mt-20 md:mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-4">
            <h3 className="label text-muted">Related writing</h3>
            <Link href="/writing" className="inline-flex items-center gap-1.5 font-medium">
              <Roll>All writing</Roll>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {related.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/writing/${article.slug}`}
                  className="group flex h-full flex-col gap-3 rounded-[1.75rem] bg-card p-7 shadow-[inset_0_0_0_1px_var(--color-line)] transition-transform duration-500 ease-out-expo hover:-translate-y-1"
                >
                  <p className="label flex flex-wrap items-center gap-3 text-muted">
                    <span className="text-ember">{article.topic}</span>
                    <span>{article.readingMinutes} min read</span>
                  </p>
                  <p className="display text-2xl leading-tight transition-colors duration-300 group-hover:text-ember md:text-3xl">
                    {article.title}
                  </p>
                  <p className="leading-relaxed text-muted">{article.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </>
  );
}
