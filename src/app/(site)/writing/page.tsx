import type { Metadata } from "next";
import { Suspense, type ReactElement } from "react";
import { getSiteContent } from "@/content";
import { Writing } from "@/components/sections/writing";

export const metadata: Metadata = {
  title: "Writing",
  description: "Practical notes from building systems — what worked, what failed and what I’d do differently.",
};

interface WritingPageProps {
  searchParams: Promise<{ tag?: string | string[] }>;
}

function WritingFallback(): ReactElement {
  return (
    <div aria-hidden className="shell pt-4 pb-20 md:pt-8 md:pb-32">
      <span className="block h-3 w-24 animate-pulse rounded bg-ink/10" />
      <span className="mt-6 block h-12 w-2/3 animate-pulse rounded bg-ink/10 md:h-16" />
      <span className="mt-10 block h-64 w-full animate-pulse rounded-[2rem] bg-ink/10 md:mt-14" />
    </div>
  );
}

async function WritingContent({ searchParams }: WritingPageProps): Promise<ReactElement> {
  const { tag } = await searchParams;
  const activeTag = typeof tag === "string" && tag.trim() ? tag.trim() : null;
  const { articles } = await getSiteContent();
  const visible = activeTag
    ? articles.filter((article) => article.tags.some((item) => item.toLowerCase() === activeTag.toLowerCase()))
    : articles;
  const tags = [...new Set(articles.flatMap((article) => article.tags))].sort((a, b) => a.localeCompare(b));

  return <Writing articles={visible} activeTag={activeTag} tags={tags} />;
}

export default function WritingPage({ searchParams }: WritingPageProps): ReactElement {
  return (
    <div className="bg-paper-deep">
      <Suspense fallback={<WritingFallback />}>
        <WritingContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
