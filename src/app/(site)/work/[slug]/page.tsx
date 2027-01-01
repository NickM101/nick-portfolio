import { Suspense, type ReactElement } from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getProjectPage, getSiteContent } from "@/content";
import { listPublishedProjects } from "@/lib/data/projects";
import { absoluteUrl } from "@/lib/site";
import { ContentCta } from "@/components/content-cta";
import { BookReader } from "@/components/reading/book-reader";
import { ProjectEngineeringNotes } from "@/components/work/project-engineering-notes";
import { ProjectFaq } from "@/components/work/project-faq";
import { ProjectGallery } from "@/components/work/project-gallery";
import { ProjectHero } from "@/components/work/project-hero";
import { ProjectRelated } from "@/components/work/project-related";
import { ProjectStoryTabs } from "@/components/work/project-story-tabs";
import { ProjectSystemPath } from "@/components/work/project-system-path";
import styles from "@/components/work/project-detail.module.css";

const PLACEHOLDER_SLUG = "__placeholder__";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const projects = await listPublishedProjects();
  if (projects.length === 0) return [{ slug: PLACEHOLDER_SLUG }];
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) return { title: "Work" };

  const { project } = await getProjectPage(slug);
  if (!project) return { title: "Work" };

  const title = project.seoTitle?.trim() || project.title;
  const description = project.seoDescription?.trim() || project.summary;
  const cover = project.coverUrl;

  return {
    title,
    description,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/work/${project.slug}`,
      publishedTime: project.publishedAt ?? undefined,
      modifiedTime: project.updatedAt,
      tags: project.tags.length > 0 ? [...project.tags] : undefined,
      images: cover ? [{ url: cover, alt: project.coverAlt || project.title }] : undefined,
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title,
      description,
      images: cover ? [cover] : undefined,
    },
  };
}

function ProjectFallback(): ReactElement {
  return (
    <div className={`${styles.page} pt-18 md:pt-20`}>
      <div className="shell flex flex-col items-center py-24 md:py-32">
        <span className="block h-3 w-24 animate-pulse rounded bg-ink/10" />
        <span className="mt-10 block h-4 w-40 animate-pulse rounded bg-ink/10" />
        <span className="mt-6 block h-16 w-4/5 animate-pulse rounded bg-ink/10 md:h-24" />
        <span className="mt-5 block h-5 w-2/3 animate-pulse rounded bg-ink/10" />
      </div>
    </div>
  );
}

async function ProjectDetail({ params }: ProjectPageProps): Promise<ReactElement> {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();

  const { project, redirectTo } = await getProjectPage(slug);
  if (redirectTo) permanentRedirect(`/work/${redirectTo}`);
  if (!project) notFound();

  const site = await getSiteContent();
  const author = `${site.profile.firstName} ${site.profile.lastName}`;
  const group = site.groups.find((item) => item.id === project.group);
  const groupTitle = group?.title ?? (project.group === "digital" ? "Digital" : "Systems");
  const published = formatDate(project.publishedAt);
  const related = site.projects
    .filter((item) => item.slug !== project.slug && item.group === project.group)
    .slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.title,
    description: project.seoDescription?.trim() || project.summary,
    url: absoluteUrl(`/work/${project.slug}`),
    datePublished: project.publishedAt ?? undefined,
    dateModified: project.updatedAt,
    genre: project.category,
    about: groupTitle,
    keywords: project.tags.length > 0 ? project.tags.join(", ") : undefined,
    image: project.coverUrl ? absoluteUrl(project.coverUrl) : undefined,
    creator: { "@type": "Person", name: author },
    author: { "@type": "Person", name: author },
  };

  return (
    <article className={`${styles.page} pt-18 md:pt-20`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <ProjectHero project={project} groupTitle={groupTitle} published={published} />

      <ProjectSystemPath steps={project.systemPath} group={project.group} />

      <ProjectStoryTabs
        outline={project.outline}
        role={project.role}
        category={project.category}
        group={project.group}
        factsCount={project.facts.length}
        tagsCount={project.tags.length}
      />

      <ProjectGallery project={project} groupTitle={groupTitle} />

      <section className={`shell ${styles.reading}`} aria-labelledby="project-read">
        <div className={styles.readingHead}>
          <p className={styles.kicker}>The full story</p>
          <h2 id="project-read" className={styles.sectionTitle}>
            Read the case study.
          </h2>
        </div>
        <div className={styles.readingWrap}>
          <BookReader content={project.body} label={`${project.title} pages`} />
        </div>
        <div className={styles.readingFoot}>
          <ContentCta
            backHref="/work"
            backLabel="Back to work"
            message="Have a similar problem? Let’s talk it through."
          />
        </div>
      </section>

      <ProjectEngineeringNotes notes={project.engineeringNotes} group={project.group} />

      <ProjectFaq
        outline={project.outline}
        category={project.category}
        group={project.group}
        groupTitle={groupTitle}
        timeline={project.timeline}
        email={site.profile.email}
      />

      <ProjectRelated related={related} groupTitle={groupTitle} />
    </article>
  );
}

export default function ProjectPage({ params }: ProjectPageProps): ReactElement {
  return (
    <Suspense fallback={<ProjectFallback />}>
      <ProjectDetail params={params} />
    </Suspense>
  );
}
