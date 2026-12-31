"use client";

import { memo, useCallback, useMemo, useState, type ReactElement } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Article, DisciplineGroup, DisciplineGroupId, Project } from "@/content/types";
import { EASE_OUT, pad } from "@/lib/motion";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";
import { ProjectArt } from "./project-art";

const ProjectDialog = dynamic(() => import("./project-dialog"), { ssr: false });

export type WorkFilter = "all" | DisciplineGroupId;

const THEME: Record<DisciplineGroupId, string> = {
  digital: "bg-ember",
  systems: "bg-forest",
};

interface CardProps {
  project: Project;
  number: string;
  flipped: boolean;
  onOpen: (project: Project) => void;
}

const Card = memo(function Card({ project, number, flipped, onOpen }: CardProps): ReactElement {
  return (
    <article className="group grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={() => onOpen(project)}
        className={`relative aspect-[4/3] overflow-hidden rounded-3xl md:aspect-[16/10] lg:col-span-7 ${flipped ? "lg:order-2" : ""}`}
      >
        <ProjectArt kind={project.art} label={`Case study ${number}`} />
        <span className="absolute right-5 bottom-5 grid size-14 scale-75 place-items-center rounded-full bg-paper text-ink opacity-0 transition-all duration-500 ease-out-expo group-hover:scale-100 group-hover:opacity-100">
          <ArrowUpRight size={22} />
        </span>
      </button>
      <div className="lg:col-span-5">
        <p className="label flex flex-wrap items-center gap-3 text-muted">
          <span className={project.group === "digital" ? "text-ember" : "text-forest"}>{number}</span>
          {project.category}
          {project.isPlaceholder ? <span className="rounded-full border border-line px-2.5 py-1">Placeholder</span> : null}
        </p>
        <h3 className="display mt-4 text-[clamp(2.5rem,4.6vw,4.25rem)]">{project.title}</h3>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">{project.summary}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-card px-3.5 py-1.5 text-sm shadow-[inset_0_0_0_1px_var(--color-line)]">
              {tag}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => onOpen(project)}
          aria-label={`View case study: ${project.title}`}
          className="mt-8 inline-flex items-center gap-3 font-medium"
        >
          <span className="border-b border-current pb-0.5">View case study</span>
          <span className="grid size-10 place-items-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-expo group-hover:rotate-45">
            <ArrowUpRight size={18} aria-hidden />
          </span>
        </button>
      </div>
    </article>
  );
});

function FocusPanel({ group }: { group: DisciplineGroup }): ReactElement {
  return (
    <Reveal className="mb-12">
      <div className={`overflow-hidden rounded-3xl p-7 text-paper md:p-10 ${THEME[group.id]}`}>
        <p className="label opacity-80">{group.title}</p>
        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h3 className="display text-[clamp(2.5rem,5vw,4.5rem)]">{group.heroTitle}</h3>
            <p className="mt-4 max-w-md text-lg leading-snug opacity-85">{group.summary}</p>
          </div>
          <ul className="flex max-w-md flex-wrap gap-2 lg:justify-end">
            {group.disciplines.map((discipline) => (
              <li key={discipline.id} className="rounded-full border border-current/40 px-3.5 py-1.5 text-sm">
                {discipline.title}
              </li>
            ))}
          </ul>
        </div>
        <Link
          href={`/expertise#group-${group.id}`}
          className="mt-8 inline-flex items-center gap-2 border-b border-current/50 pb-1 font-medium"
        >
          <Roll>Explore the disciplines</Roll>
          <ArrowUpRight size={18} aria-hidden />
        </Link>
      </div>
    </Reveal>
  );
}

export function WorkSkeleton(): ReactElement {
  return (
    <div aria-hidden>
      <div className="mb-12 inline-flex gap-1 rounded-full border border-line bg-paper/60 p-1">
        <span className="h-9 w-16 animate-pulse rounded-full bg-line" />
        <span className="h-9 w-20 animate-pulse rounded-full bg-line" />
        <span className="h-9 w-20 animate-pulse rounded-full bg-line" />
      </div>
      <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
        <div className="aspect-[4/3] animate-pulse rounded-3xl bg-line md:aspect-[16/10] lg:col-span-7" />
        <div className="flex flex-col gap-4 lg:col-span-5">
          <span className="h-3 w-32 animate-pulse rounded bg-line" />
          <span className="h-12 w-3/4 animate-pulse rounded bg-line" />
          <span className="h-4 w-full animate-pulse rounded bg-line" />
          <span className="h-4 w-2/3 animate-pulse rounded bg-line" />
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
  const [selected, setSelected] = useState<Project | null>(null);
  const [dialogLoaded, setDialogLoaded] = useState(false);

  const activeGroup = groups.find((group) => group.id === filter) ?? null;
  const filters = useMemo(
    () => [{ id: "all" as WorkFilter, label: "All" }, ...groups.map((group) => ({ id: group.id as WorkFilter, label: group.heroTitle }))],
    [groups],
  );
  const numbered = useMemo(() => projects.map((project, index) => ({ project, number: pad(index) })), [projects]);
  const visible = numbered.filter(({ project }) => filter === "all" || project.group === filter);
  const related = activeGroup ? articles.filter((article) => article.group === activeGroup.id) : [];

  const open = useCallback((project: Project): void => {
    setDialogLoaded(true);
    setSelected(project);
  }, []);
  const close = useCallback((): void => setSelected(null), []);

  const changeFilter = (id: WorkFilter): void => {
    if (id === filter) return;
    router.replace(id === "all" ? pathname : `${pathname}?focus=${id}`, { scroll: false });
  };

  return (
    <>
      {activeGroup ? <FocusPanel group={activeGroup} /> : null}

      <div role="group" aria-label="Filter projects" className="mb-12 inline-flex rounded-full border border-line bg-paper/60 p-1">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => changeFilter(item.id)}
            className={`relative rounded-full px-5 py-2 text-sm font-medium transition-colors ${filter === item.id ? "text-paper" : "hover:text-ember"}`}
          >
            {filter === item.id ? (
              <motion.span layoutId="work-filter" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
            ) : null}
            <span className="relative">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-16 md:gap-24">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map(({ project, number }, index) => (
            <motion.div
              key={project.slug}
              layout="position"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <Card project={project} number={number} flipped={index % 2 === 1} onOpen={open} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {related.length > 0 ? (
        <div className="mt-20 border-t border-line pt-8 md:mt-28">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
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
                  href="/writing"
                  className="group flex h-full flex-col gap-3 rounded-3xl bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-line)] transition-transform duration-500 ease-out-expo hover:-translate-y-1"
                >
                  <p className="label flex flex-wrap items-center gap-3 text-muted">
                    {article.topic}
                    <span className="rounded-full border border-line px-2.5 py-1">{article.status}</span>
                  </p>
                  <p className="display text-2xl leading-tight md:text-3xl">{article.title}</p>
                  <p className="leading-relaxed text-muted">{article.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {dialogLoaded ? <ProjectDialog project={selected} onClose={close} /> : null}
    </>
  );
}
