import { Suspense, type ReactElement } from "react";
import type { Metadata } from "next";
import { getSiteContent } from "@/content";
import type { Article, DisciplineGroup, Project } from "@/content/types";
import { WorkBrowser, WorkSkeleton, type WorkFilter } from "@/components/work/work";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected projects and case studies across software, applied AI and connected systems.",
};

interface WorkListProps {
  searchParams: Promise<{ focus?: string | string[] | undefined }>;
  projects: readonly Project[];
  groups: readonly DisciplineGroup[];
  articles: readonly Article[];
}

const heading = (
  <div className="mb-10 md:mb-12">
    <p className="label mb-5 flex items-center gap-3 text-muted">
      <span className="size-1.5 rounded-full bg-ember" aria-hidden />
      (02) Selected work
    </p>
    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
      <h1 className="display text-balance text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02] lg:col-span-7">
        Proof over promises.
      </h1>
      <p className="max-w-md leading-relaxed text-muted lg:col-span-5">
        Case studies across software, applied AI and connected systems — the problem, the approach and what changed.
      </p>
    </div>
  </div>
);

async function WorkList({ searchParams, projects, groups, articles }: WorkListProps): Promise<ReactElement> {
  const { focus } = await searchParams;
  const requested = Array.isArray(focus) ? focus[0] : focus;
  const activeGroup = groups.find((group) => group.id === requested) ?? null;
  const filter: WorkFilter = activeGroup?.id ?? "all";

  return (
    <WorkBrowser
      projects={projects}
      groups={groups}
      articles={articles}
      heading={heading}
      filter={filter}
    />
  );
}

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string | string[] | undefined }>;
}): Promise<ReactElement> {
  const { projects, groups, articles } = await getSiteContent();

  return (
    <div className="bg-paper-deep">
      <Suspense
        fallback={
          <div className="shell pt-24 pb-20 md:pt-28 md:pb-24">
            {heading}
            <WorkSkeleton />
          </div>
        }
      >
        <WorkList searchParams={searchParams} projects={projects} groups={groups} articles={articles} />
      </Suspense>
    </div>
  );
}
