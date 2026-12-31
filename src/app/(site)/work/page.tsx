import { Suspense, type ReactElement } from "react";
import type { Metadata } from "next";
import { getSiteContent } from "@/content";
import type { Article, DisciplineGroup, Project } from "@/content/types";
import { SectionHeading } from "@/components/ui/section-heading";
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

async function WorkList({ searchParams, projects, groups, articles }: WorkListProps): Promise<ReactElement> {
  const { focus } = await searchParams;
  const requested = Array.isArray(focus) ? focus[0] : focus;
  const activeGroup = groups.find((group) => group.id === requested) ?? null;
  const filter: WorkFilter = activeGroup?.id ?? "all";

  return <WorkBrowser projects={projects} groups={groups} articles={articles} filter={filter} />;
}

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string | string[] | undefined }>;
}): Promise<ReactElement> {
  const { projects, groups, articles } = await getSiteContent();

  return (
    <div className="bg-paper-deep pt-18">
      <section id="work" className="pt-4 pb-20 md:pt-8 md:pb-32">
        <div className="shell">
          <SectionHeading
            index="02"
            label="Selected work"
            title="Proof over"
            accent="promises."
            accentItalic={false}
            divider={false}
          >
            Case studies across software, applied AI and connected systems — the problem, the approach and what
            changed.
          </SectionHeading>
          <Suspense fallback={<WorkSkeleton />}>
            <WorkList searchParams={searchParams} projects={projects} groups={groups} articles={articles} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
