import { Suspense, type ReactElement } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProjectPage, getSiteContent } from "@/content";
import { listPublishedProjects } from "@/lib/data/projects";
import { absoluteUrl } from "@/lib/site";
import { ContentCta } from "@/components/content-cta";
import { Markdown } from "@/components/markdown";
import { Reveal } from "@/components/ui/reveal";
import { Roll } from "@/components/ui/roll";
import { ProjectArt } from "@/components/work/project-art";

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
    <div className="bg-paper-deep pt-18 md:pt-20">
      <div aria-hidden className="bg-night">
        <div className="shell pt-14 pb-32 md:pt-20 md:pb-40">
          <span className="block h-3 w-24 animate-pulse rounded bg-paper/15" />
          <span className="mt-10 block h-4 w-32 animate-pulse rounded bg-paper/15" />
          <span className="mt-6 block h-16 w-4/5 animate-pulse rounded bg-paper/15 md:h-24" />
          <span className="mt-5 block h-5 w-2/3 animate-pulse rounded bg-paper/15" />
        </div>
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
  const isDigital = project.group === "digital";
  const heroAccent = isDigital ? "text-ember-soft" : "text-forest-soft";
  const factAccent = isDigital ? "text-ember" : "text-forest";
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
    <article className="bg-paper-deep pt-18 md:pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="bg-night text-paper">
        <div className="shell pt-14 pb-32 md:pt-20 md:pb-40">
          <Link
            href="/work"
            className="label inline-flex items-center gap-2 text-paper/60 transition-colors hover:text-paper"
          >
            <ArrowLeft size={14} aria-hidden />
            All work
          </Link>

          <p className={`label mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 ${heroAccent}`}>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden
                className={`size-2 rounded-full ${isDigital ? "bg-ember" : "bg-forest-soft"}`}
              />
              {groupTitle}
            </span>
            <span aria-hidden className="text-paper/60">
              /
            </span>
            <span className="text-paper/70">{project.category}</span>
          </p>

          <h1 className="display mt-5 max-w-5xl text-balance text-[clamp(2.75rem,7vw,6.5rem)]">
            {project.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-paper/75 md:text-xl">{project.summary}</p>

          <dl className="mt-10 grid gap-6 border-t border-paper/15 pt-6 sm:grid-cols-3">
            {project.role ? (
              <div>
                <dt className="label text-paper/70">Role</dt>
                <dd className="mt-2 text-paper/90">{project.role}</dd>
              </div>
            ) : null}
            {project.timeline ? (
              <div>
                <dt className="label text-paper/70">Timeline</dt>
                <dd className="mt-2 text-paper/90">{project.timeline}</dd>
              </div>
            ) : null}
            {project.team ? (
              <div>
                <dt className="label text-paper/70">Team</dt>
                <dd className="mt-2 text-paper/90">{project.team}</dd>
              </div>
            ) : null}
          </dl>

          {project.liveUrl || project.repoUrl ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ember hover:text-paper"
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
                  className="inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink"
                >
                  <Roll>View code</Roll>
                  <ArrowUpRight size={16} aria-hidden />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>

      <div className="shell -mt-20 md:-mt-24">
        <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-card shadow-[0_40px_80px_-40px_rgb(0_0_0/0.55)]">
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
      </div>

      <section className="shell py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-16">
          <div className="min-w-0 max-w-3xl">
            <Markdown content={project.body} />

            {project.tags.length > 0 ? (
              <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2 border-t border-line pt-8">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-card px-3.5 py-1.5 text-sm shadow-[inset_0_0_0_1px_var(--color-line)]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {project.facts.length > 0 || published ? (
            <aside aria-label="Project facts" className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
                <h2 className="label text-muted">At a glance</h2>
                {project.facts.length > 0 ? (
                  <dl className="mt-5 flex flex-col gap-5">
                    {project.facts.map((fact) => (
                      <div key={fact.label}>
                        <dt className={`label ${factAccent}`}>{fact.label}</dt>
                        <dd className="mt-1.5 leading-relaxed">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {published ? (
                  <p className="label mt-6 border-t border-line pt-5 text-muted">Published {published}</p>
                ) : null}
              </div>
            </aside>
          ) : null}
        </div>
      </section>

      {project.outline.length > 0 ? (
        <section aria-labelledby="project-outline" className="shell pb-16 md:pb-20">
          <div className="border-t border-line pt-6">
            <h2 id="project-outline" className="label text-muted">
              Outline
            </h2>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {project.outline.map((step, index) => (
              <li
                key={`${step.label}-${index}`}
                className="rounded-3xl bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-8"
              >
                <span className={`label ${factAccent}`}>{String(index + 1).padStart(2, "0")}</span>
                <h3 className="display mt-4 text-3xl leading-tight md:text-4xl">{step.label}</h3>
                <p className="mt-3 leading-relaxed text-muted">{step.value}</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="shell pb-16 md:pb-20">
        <div className="max-w-3xl">
          <ContentCta
            backHref="/work"
            backLabel="Back to work"
            message="Have a similar problem? Let’s talk it through."
          />
        </div>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related-work" className="shell pb-16 md:pb-24">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-6">
            <h2 id="related-work" className="label text-muted">
              More {groupTitle.toLowerCase()} work
            </h2>
            <Link href="/work" className="inline-flex items-center gap-1.5 font-medium">
              <Roll>All work</Roll>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {related.map((item, index) => (
              <Reveal key={item.slug} delay={index * 0.08} className="h-full">
                <Link
                  href={`/work/${item.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card shadow-[inset_0_0_0_1px_var(--color-line)]"
                >
                  <div className="aspect-[16/9]">
                    <ProjectArt kind={item.art} label={item.category} />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <p className="label text-muted">{item.category}</p>
                    <h3 className="display text-3xl">{item.title}</h3>
                    <p className="leading-relaxed text-muted">{item.summary}</p>
                    <span className="mt-auto inline-flex items-center gap-2 pt-3 font-medium">
                      View case study
                      <ArrowUpRight
                        size={16}
                        aria-hidden
                        className="transition-transform duration-500 ease-out-expo group-hover:rotate-45"
                      />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}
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
