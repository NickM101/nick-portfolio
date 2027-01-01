import { Suspense, type ReactElement } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { getArticlePage, getSiteContent } from "@/content";
import { resolveAuthor } from "@/lib/data/authors";
import { listPublishedArticles } from "@/lib/data/articles";
import { absoluteUrl } from "@/lib/site";
import { articleCanonicalUrl, articlePath, articleRobots, buildArticleJsonLd } from "@/lib/article-meta";
import { extractHeadings } from "@/lib/article-toc";
import { ContentCta } from "@/components/content-cta";
import { Markdown } from "@/components/markdown";
import { BackToTop } from "@/components/ui/back-to-top";
import { Reveal } from "@/components/ui/reveal";
import { Roll } from "@/components/ui/roll";
import { ArticleHero } from "@/components/writing/article-hero";
import { ArticleShareRail } from "@/components/writing/article-share-rail";
import { ArticleToc } from "@/components/writing/article-toc";
import styles from "./article.module.css";

const PLACEHOLDER_SLUG = "__placeholder__";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

const GROUP_LABEL = { digital: "Digital", systems: "Systems" } as const;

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

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const articles = await listPublishedArticles();
  if (articles.length === 0) return [{ slug: PLACEHOLDER_SLUG }];
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) return { title: "Writing" };

  const { article } = await getArticlePage(slug);
  if (!article) return { title: "Writing" };

  const title = article.seoTitle?.trim() || article.title;
  const description = article.seoDescription?.trim() || article.excerpt;
  const ogTitle = article.ogTitle?.trim() || title;
  const ogDescription = article.ogDescription?.trim() || description;
  const cover = article.ogImage || article.coverUrl;
  const canonical = articleCanonicalUrl(article);
  const keywords = [...new Set([...article.tags, ...article.seoKeywords])];

  return {
    title,
    description,
    keywords: keywords.length > 0 ? keywords : undefined,
    alternates: {
      canonical,
      languages: { [article.locale]: canonical },
    },
    robots: articleRobots(article),
    openGraph: {
      type: "article",
      title: ogTitle,
      description: ogDescription,
      url: canonical,
      siteName: undefined,
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt,
      tags: keywords.length > 0 ? keywords : undefined,
      images: cover
        ? [{ url: absoluteUrl(cover), alt: article.coverAlt || article.title }]
        : undefined,
    },
    twitter: {
      card: article.twitterCard,
      title: ogTitle,
      description: ogDescription,
      images: cover ? [absoluteUrl(cover)] : undefined,
    },
  };
}

function ArticleFallback(): ReactElement {
  return (
    <div aria-hidden className="bg-paper-deep pt-18 md:pt-20">
      <div className="shell pt-6 md:pt-8">
        <div className="mx-auto max-w-6xl">
          <span className="block h-3 w-24 animate-pulse rounded bg-line" />
          <span className="mt-5 block h-[32rem] animate-pulse rounded-[2rem] bg-line/70 md:rounded-[2.5rem]" />
          <span className="mt-8 block h-[28rem] animate-pulse rounded-[2rem] bg-line/60" />
        </div>
      </div>
    </div>
  );
}

async function ArticleDetail({ params }: ArticlePageProps): Promise<ReactElement> {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();

  const { article, redirectTo } = await getArticlePage(slug);
  if (redirectTo) permanentRedirect(`/writing/${redirectTo}`);
  if (!article) notFound();

  const site = await getSiteContent();
  const author = await resolveAuthor(article.authorId);
  const authorName = author.name || `${site.profile.firstName} ${site.profile.lastName}`.trim();
  const published = formatDate(article.publishedAt);
  const reviewed = formatDate(article.lastReviewedAt);
  const updated = formatDate(article.updatedAt);
  const headings = extractHeadings(article.body);
  const showToc = headings.length >= 3;
  const sameGroup = site.articles.filter((item) => item.slug !== article.slug && item.group === article.group);
  const otherGroups = site.articles.filter((item) => item.slug !== article.slug && item.group !== article.group);
  const related = [...sameGroup, ...otherGroups].slice(0, 2);
  const relatedLabel = sameGroup.length > 0 ? `More in ${GROUP_LABEL[article.group].toLowerCase()}` : "More writing";
  const currentIndex = site.articles.findIndex((item) => item.slug === article.slug);
  const newer = currentIndex > 0 ? site.articles[currentIndex - 1] : null;
  const older = currentIndex >= 0 && currentIndex < site.articles.length - 1 ? site.articles[currentIndex + 1] : null;
  const jsonLd = buildArticleJsonLd(article, author, site.profile);
  const publicPath = articlePath(article);
  const disclosures: string[] = [];
  if (article.disclosureType === "sponsored") disclosures.push("This article is sponsored content.");
  if (article.disclosureType === "press_release") disclosures.push("This article is a press release.");
  if (article.forwardLooking) disclosures.push("This article contains forward-looking statements.");
  if (article.machineTranslated) disclosures.push("This article was translated with machine assistance.");

  return (
    <article id="article-top" className="scroll-mt-24 bg-paper-deep pt-18 md:pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="shell pt-6 md:pt-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/writing"
            className="label inline-flex items-center gap-2 text-muted transition-colors hover:text-ember"
          >
            <ArrowLeft size={14} aria-hidden />
            All writing
          </Link>

          <ArticleHero
            article={article}
            authorName={authorName}
            groupLabel={GROUP_LABEL[article.group]}
            published={published}
            updated={updated}
          />

          {disclosures.length > 0 ? (
            <ul aria-label="Disclosures" className="mt-5 flex flex-wrap gap-2">
              {disclosures.map((notice) => (
                <li
                  key={notice}
                  className="rounded-full border border-ember/25 bg-ember/10 px-3.5 py-1.5 text-xs text-ember"
                >
                  {notice}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="sticky top-0 z-30 mt-6 border-y border-line bg-paper-deep/85 backdrop-blur-md md:mt-8">
        <div className="shell">
          <div className="mx-auto flex h-11 max-w-6xl items-center justify-between gap-4">
            <a href="#article-top" className="truncate text-sm font-medium transition-colors hover:text-ember">
              {article.title}
            </a>
            <div className="flex shrink-0 items-center gap-5">
              <span className="label hidden text-muted sm:inline">{article.readingMinutes} min read</span>
              {showToc ? (
                <a href="#article-contents" className="label text-ember hover:underline hover:underline-offset-2">
                  Contents
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <section className="shell py-8 md:py-12">
        <div className="mx-auto max-w-6xl">
          <div
            id="article-contents"
            className="scroll-mt-24 rounded-[2rem] bg-paper p-6 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-10 md:p-12 xl:grid xl:grid-cols-[15rem_minmax(0,44rem)] xl:justify-center xl:gap-12"
          >
            <div className="min-w-0 xl:col-start-1 xl:row-start-1">
              {showToc ? <ArticleToc headings={headings} /> : null}
            </div>

            <div className="min-w-0 xl:col-start-2 xl:row-start-1">
              <div id="article-body">
                <Markdown content={article.body} className={styles.body} />
              </div>

              {article.transcriptUrl ? (
                <p className="mt-10 flex items-center gap-2 text-sm">
                  <FileText size={16} aria-hidden className="text-ember" />
                  <a
                    href={article.transcriptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember"
                  >
                    Read the transcript
                  </a>
                </p>
              ) : null}

              <section
                aria-labelledby="article-author"
                className="mt-12 flex flex-col gap-5 border-t border-line pt-8 sm:flex-row sm:items-start"
              >
                <span
                  aria-hidden
                  className="display grid size-14 shrink-0 place-items-center rounded-full bg-ink text-lg text-paper"
                >
                  {initials(authorName)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="label text-ember">Written by</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 id="article-author" className="display text-2xl">
                      {authorName}
                    </h2>
                    {author.verified ? (
                      <span className="label inline-flex items-center rounded-full border border-forest/25 bg-forest/10 px-2.5 py-1 text-[0.62rem] text-forest">
                        Verified author
                      </span>
                    ) : null}
                  </div>
                  {author.role ? <p className="mt-1 text-sm text-muted">{author.role}</p> : null}
                  {author.bio ? <p className="mt-3 leading-relaxed text-muted">{author.bio}</p> : null}
                  {author.credentials ? <p className="mt-2 text-sm text-muted">{author.credentials}</p> : null}
                  <Link href="/about" className="mt-4 inline-flex items-center gap-1.5 font-medium">
                    <Roll>More about me</Roll>
                    <ArrowUpRight size={16} aria-hidden />
                  </Link>
                </div>
              </section>

              <ArticleShareRail
                title={article.title}
                excerpt={article.excerpt}
                url={absoluteUrl(publicPath)}
                socials={site.profile.socials}
              />

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                <p className="text-xs text-muted">
                  {reviewed ? (
                    <>
                      Reviewed <time dateTime={article.lastReviewedAt ?? undefined}>{reviewed}</time> ·{" "}
                    </>
                  ) : null}
                  Locale {article.locale} ·{" "}
                  <a
                    href={absoluteUrl(publicPath)}
                    className="underline decoration-line underline-offset-2 hover:text-ember"
                  >
                    Permalink
                  </a>
                </p>
                <BackToTop tone="light" />
              </div>

              <ContentCta
                backHref="/writing"
                backLabel="Back to writing"
                message="Have a problem like this in mind? Let’s talk it through."
              />
            </div>
          </div>
        </div>

        {newer || older ? (
          <nav aria-label="Article navigation" className="mt-12 max-w-6xl border-t border-line pt-8 md:mt-16">
            <div className="grid gap-4 sm:grid-cols-2">
              {newer ? (
                <Link
                  href={`/writing/${newer.slug}`}
                  className="group flex flex-col gap-2 rounded-2xl border border-line bg-card p-5 transition-colors hover:border-ember/50"
                >
                  <span className="label inline-flex items-center gap-2 text-muted">
                    <ArrowLeft size={13} aria-hidden />
                    Newer note
                  </span>
                  <span className="display text-xl leading-tight transition-colors group-hover:text-ember md:text-2xl">
                    {newer.title}
                  </span>
                  <span className="label mt-1 text-muted">{newer.readingMinutes} min read</span>
                </Link>
              ) : (
                <span aria-hidden className="hidden sm:block" />
              )}
              {older ? (
                <Link
                  href={`/writing/${older.slug}`}
                  className="group flex flex-col gap-2 rounded-2xl border border-line bg-card p-5 text-right transition-colors hover:border-ember/50 sm:col-start-2"
                >
                  <span className="label inline-flex items-center justify-end gap-2 text-muted">
                    Older note
                    <ArrowRight size={13} aria-hidden />
                  </span>
                  <span className="display text-xl leading-tight transition-colors group-hover:text-ember md:text-2xl">
                    {older.title}
                  </span>
                  <span className="label mt-1 text-muted">{older.readingMinutes} min read</span>
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}

        {related.length > 0 ? (
          <aside
            aria-labelledby="related-writing"
            className="mt-12 max-w-6xl border-t border-line pt-8 md:mt-16"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 id="related-writing" className="label text-muted">
                {relatedLabel}
              </h2>
              <Link href="/writing" className="inline-flex items-center gap-1.5 font-medium">
                <Roll>All writing</Roll>
                <ArrowUpRight size={16} aria-hidden />
              </Link>
            </div>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {related.map((item, index) => (
                <li key={item.slug}>
                  <Reveal delay={index * 0.08} className="h-full">
                    <Link
                      href={`/writing/${item.slug}`}
                      className="group flex h-full flex-col gap-3 rounded-3xl bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-line)] transition-transform duration-500 ease-out-expo hover:-translate-y-1"
                    >
                      <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
                        <span className="text-ember">{item.topic}</span>
                        {formatDate(item.publishedAt) ? <span>{formatDate(item.publishedAt)}</span> : null}
                        <span>{item.readingMinutes} min read</span>
                      </p>
                      <p className="display text-2xl leading-tight md:text-3xl">{item.title}</p>
                      <p className="leading-relaxed text-muted">{item.excerpt}</p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-3 font-medium">
                        Read note
                        <ArrowUpRight
                          size={16}
                          aria-hidden
                          className="transition-transform duration-500 ease-out-expo group-hover:rotate-45"
                        />
                      </span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </section>
    </article>
  );
}

export default function ArticlePage({ params }: ArticlePageProps): ReactElement {
  return (
    <Suspense fallback={<ArticleFallback />}>
      <ArticleDetail params={params} />
    </Suspense>
  );
}
