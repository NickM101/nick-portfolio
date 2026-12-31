import { Suspense, type ReactElement } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import { getArticlePage, getSiteContent } from "@/content";
import { resolveAuthor } from "@/lib/data/authors";
import { listPublishedArticles } from "@/lib/data/articles";
import { absoluteUrl } from "@/lib/site";
import { articleCanonicalUrl, articlePath, articleRobots, buildArticleJsonLd } from "@/lib/article-meta";
import { ContentCta } from "@/components/content-cta";
import { Markdown } from "@/components/markdown";
import { Reveal } from "@/components/ui/reveal";
import { Roll } from "@/components/ui/roll";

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
    <div className="bg-paper-deep pt-18 md:pt-20">
      <div aria-hidden className="shell pt-14 pb-14 md:pt-20 md:pb-20">
        <span className="block h-3 w-24 animate-pulse rounded bg-line" />
        <span className="mt-10 block h-4 w-28 animate-pulse rounded bg-line" />
        <span className="mt-6 block h-16 w-4/5 animate-pulse rounded bg-line md:h-24" />
        <span className="mt-5 block h-5 w-2/3 animate-pulse rounded bg-line" />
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
  const sameGroup = site.articles.filter((item) => item.slug !== article.slug && item.group === article.group);
  const otherGroups = site.articles.filter((item) => item.slug !== article.slug && item.group !== article.group);
  const related = [...sameGroup, ...otherGroups].slice(0, 2);
  const relatedLabel = sameGroup.length > 0 ? `More in ${GROUP_LABEL[article.group].toLowerCase()}` : "More writing";
  const jsonLd = buildArticleJsonLd(article, author, site.profile);
  const publicPath = articlePath(article);
  const disclosures: string[] = [];
  if (article.disclosureType === "sponsored") disclosures.push("This article is sponsored content.");
  if (article.disclosureType === "press_release") disclosures.push("This article is a press release.");
  if (article.forwardLooking) disclosures.push("This article contains forward-looking statements.");
  if (article.machineTranslated) disclosures.push("This article was translated with machine assistance.");

  return (
    <article className="bg-paper-deep pt-18 md:pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="border-b border-line">
        <div className="shell">
          <div className="mx-auto max-w-5xl pt-14 pb-14 md:pt-20 md:pb-20">
            <Link
              href="/writing"
              className="label inline-flex items-center gap-2 text-muted transition-colors hover:text-ember"
            >
              <ArrowLeft size={14} aria-hidden />
              All writing
            </Link>

            <p className="label mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-ember">
              <span>{article.topic}</span>
              <span aria-hidden className="size-1 rounded-full bg-current" />
              <span className="text-muted">{GROUP_LABEL[article.group]}</span>
              <span aria-hidden className="size-1 rounded-full bg-current" />
              <span className="capitalize text-muted">{article.contentType}</span>
            </p>

            <h1 className="display mt-5 max-w-4xl text-balance text-[clamp(2.75rem,6.5vw,5.5rem)]">
              {article.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{article.excerpt}</p>

            <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-6">
              <div className="flex items-baseline gap-2">
                <dt className="label text-muted">By</dt>
                <dd className="text-sm">{authorName}</dd>
              </div>
              {published ? (
                <div className="flex items-baseline gap-2">
                  <dt className="label text-muted">Published</dt>
                  <dd className="text-sm">{published}</dd>
                </div>
              ) : null}
              {reviewed ? (
                <div className="flex items-baseline gap-2">
                  <dt className="label text-muted">Reviewed</dt>
                  <dd className="text-sm">{reviewed}</dd>
                </div>
              ) : null}
              <div className="flex items-baseline gap-2">
                <dt className="label text-muted">Reading time</dt>
                <dd className="text-sm">{article.readingMinutes} min read</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="label text-muted">Locale</dt>
                <dd className="text-sm">{article.locale}</dd>
              </div>
            </dl>

            {disclosures.length > 0 ? (
              <ul aria-label="Disclosures" className="mt-6 flex flex-wrap gap-2">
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

            {article.coverUrl ? (
              <figure className="mt-12">
                <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-card shadow-[0_30px_60px_-30px_rgb(29_23_18/0.35)]">
                  <Image
                    src={article.coverUrl}
                    alt={article.coverAlt || article.title}
                    fill
                    unoptimized
                    priority
                    sizes="(min-width: 1024px) 64rem, 100vw"
                    className="object-cover"
                  />
                </div>
                {article.heroCaption || article.heroCredit ? (
                  <figcaption className="mt-3 flex flex-wrap gap-x-3 text-xs text-muted">
                    {article.heroCaption ? <span>{article.heroCaption}</span> : null}
                    {article.heroCredit ? <span className="italic">Credit: {article.heroCredit}</span> : null}
                  </figcaption>
                ) : null}
              </figure>
            ) : null}
          </div>
        </div>
      </header>

      <div className="shell py-14 md:py-20">
        <div className="mx-auto max-w-[88rem]">
          <Markdown content={article.body} variant="book" />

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

          {article.tags.length > 0 ? (
            <ul
              aria-label="Tags"
              className="mt-12 flex flex-wrap gap-2 border-t border-line pt-8"
            >
              {article.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full bg-card px-3.5 py-1.5 text-sm shadow-[inset_0_0_0_1px_var(--color-line)]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}

          {author.bio || author.credentials ? (
            <section aria-labelledby="article-author" className="mt-10 rounded-3xl bg-card p-6 shadow-[inset_0_0_0_1px_var(--color-line)] sm:p-8">
              <p className="label text-ember">About the author</p>
              <h2 id="article-author" className="display mt-2 text-2xl">
                {authorName}
              </h2>
              {author.role ? <p className="mt-1 text-sm text-muted">{author.role}</p> : null}
              {author.bio ? <p className="mt-3 max-w-3xl leading-relaxed text-muted">{author.bio}</p> : null}
              {author.credentials ? <p className="mt-2 text-sm text-muted">{author.credentials}</p> : null}
              {author.verified ? (
                <p className="label mt-4 inline-flex items-center rounded-full border border-forest/25 bg-forest/10 px-2.5 py-1 text-[0.62rem] text-forest">
                  Verified author
                </p>
              ) : null}
            </section>
          ) : null}

          <p className="mt-8 text-xs text-muted">
            Last updated <time dateTime={article.updatedAt}>{updated}</time> ·{" "}
            <a href={absoluteUrl(publicPath)} className="underline decoration-line underline-offset-2 hover:text-ember">
              Permalink
            </a>
          </p>

          <ContentCta
            backHref="/writing"
            backLabel="Back to writing"
            message="Have a problem like this in mind? Let’s talk it through."
          />
        </div>

        {related.length > 0 ? (
          <aside
            aria-labelledby="related-writing"
            className="mx-auto mt-16 max-w-[88rem] border-t border-line pt-8 md:mt-20"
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
      </div>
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
