import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Rss } from "lucide-react";
import type { Article, DisciplineGroupId } from "@/content/types";
import { pad } from "@/lib/motion";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";
import { SectionHeading } from "../ui/section-heading";

const GROUP: Record<
  DisciplineGroupId,
  { label: string; dot: string; text: string; hoverText: string; surface: string }
> = {
  digital: {
    label: "Digital",
    dot: "bg-ember",
    text: "text-ember",
    hoverText: "group-hover:text-ember-soft group-focus-visible:text-ember-soft",
    surface: "bg-ember",
  },
  systems: {
    label: "Systems",
    dot: "bg-forest",
    text: "text-forest",
    hoverText: "group-hover:text-forest-soft group-focus-visible:text-forest-soft",
    surface: "bg-forest",
  },
};

function padCount(count: number): string {
  return String(count).padStart(2, "0");
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function Tags({ tags }: { tags: readonly string[] }): ReactElement {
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
}

/** Decorative cover for a featured note without an uploaded image. */
function FeaturedArt({ article, number }: { article: Article; number: string }): ReactElement {
  const accent = GROUP[article.group];

  if (article.coverUrl) {
    return (
      <div aria-hidden className="relative min-h-72 overflow-hidden lg:min-h-full">
        <Image
          src={article.coverUrl}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className={`relative grid min-h-72 place-items-center overflow-hidden ${accent.surface} lg:min-h-full`}
    >
      <div className="grid-paper absolute inset-0 text-paper opacity-[0.09]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgb(255_255_255/0.18),transparent_65%)]" />
      <span className="label absolute top-6 left-7 text-paper/80">Featured note</span>
      <span className="label absolute top-6 right-7 text-paper/80">({number})</span>
      <div className="relative grid aspect-square w-40 place-items-center text-paper md:w-52">
        <span className="spin-slow absolute inset-0 rounded-full border border-dashed border-paper/45" />
        <span className="absolute inset-5 rounded-full border border-paper/20" />
        <span className="display text-7xl leading-none transition-transform duration-700 ease-out-expo group-hover:scale-110">
          ✳
        </span>
      </div>
      <p className="label absolute bottom-6 left-7 text-paper/80">{article.topic}</p>
      <p className="label absolute right-7 bottom-6 text-paper/80">{article.readingMinutes} min read</p>
    </div>
  );
}

function FeaturedArticle({ article, index }: { article: Article; index: number }): ReactElement {
  const number = pad(index);
  const accent = GROUP[article.group];
  const published = formatDate(article.publishedAt);
  const href = `/writing/${article.slug}`;

  return (
    <Reveal>
      <article className="group relative overflow-hidden rounded-[2rem] bg-card shadow-[inset_0_0_0_1px_var(--color-line)]">
        <div className="grid lg:grid-cols-12">
          <div className="flex flex-col p-7 md:p-10 lg:col-span-7">
            <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
              <span className={`size-2 rounded-full ${accent.dot}`} />
              <span className={accent.text}>{article.topic}</span>
              <span aria-hidden className="size-1 rounded-full bg-current" />
              <span>{accent.label}</span>
            </p>

            <h2 className="display mt-5 text-balance text-[clamp(2.4rem,4.2vw,3.9rem)]">
              <Link
                href={href}
                className="transition-colors duration-300 after:absolute after:inset-0 after:content-[''] group-hover:text-ember"
              >
                {article.title}
              </Link>
            </h2>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{article.excerpt}</p>

            {article.tags.length > 0 ? (
              <div className="mt-6">
                <Tags tags={article.tags} />
              </div>
            ) : null}

            <div className="mt-auto flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pt-8">
              <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
                {published ? <span>{published}</span> : null}
                <span>{article.readingMinutes} min read</span>
              </p>
              <span className="inline-flex items-center gap-3 font-medium">
                <span className="border-b border-current pb-0.5">Read the note</span>
                <span className="grid size-10 place-items-center rounded-full bg-ink text-paper transition-transform duration-500 ease-out-expo group-hover:rotate-45 group-hover:bg-ember">
                  <ArrowUpRight size={18} aria-hidden />
                </span>
              </span>
            </div>
          </div>

          <div className="relative min-h-72 lg:order-first lg:col-span-5">
            <FeaturedArt article={article} number={number} />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function ArticleRow({ article, index }: { article: Article; index: number }): ReactElement {
  const accent = GROUP[article.group];
  const published = formatDate(article.publishedAt);

  return (
    <li className="border-b border-current/15">
      <Reveal delay={index * 0.08}>
        <Link
          href={`/writing/${article.slug}`}
          className="group relative isolate flex items-start gap-4 px-2 py-7 transition-colors duration-300 hover:text-paper focus-visible:text-paper md:grid md:grid-cols-[4rem_10rem_minmax(0,1fr)_2.5rem] md:gap-x-6 md:items-start md:px-4"
        >
          <span
            aria-hidden
            className="absolute inset-0 -z-10 origin-left scale-x-0 bg-ink opacity-0 transition-[transform,opacity] duration-500 ease-out-expo group-hover:scale-x-100 group-hover:opacity-100 group-focus-visible:scale-x-100 group-focus-visible:opacity-100"
          />

          <span className="label hidden pt-1 md:block">{pad(index)}</span>

          <span className="flex min-w-0 flex-1 flex-col gap-3 md:contents">
            <span className="label flex flex-wrap items-center gap-x-3 gap-y-1.5 text-muted md:flex-col md:items-start md:gap-1.5 md:pt-1">
              <span className={`flex items-center gap-2 ${accent.text} ${accent.hoverText}`}>
                <span className={`size-1.5 rounded-full ${accent.dot}`} aria-hidden />
                {article.topic}
              </span>
              <span className="md:hidden">({pad(index)})</span>
              {published ? <span className="group-hover:text-paper/70 group-focus-visible:text-paper/70">{published}</span> : null}
              <span className="group-hover:text-paper/70 group-focus-visible:text-paper/70">
                {article.readingMinutes} min read
              </span>
            </span>

            <span className="flex flex-col gap-3 md:col-start-3">
              <span className="display text-2xl leading-tight transition-transform duration-500 ease-out-expo md:text-4xl md:group-hover:translate-x-3">
                {article.title}
              </span>
              <span className="max-w-2xl leading-relaxed text-muted transition-colors duration-300 group-hover:text-paper/70 group-focus-visible:text-paper/70">
                {article.excerpt}
              </span>
            </span>
          </span>

          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-current/35 transition-transform duration-500 ease-out-expo group-hover:rotate-45 md:col-start-4 md:row-start-1">
            <ArrowUpRight size={18} aria-hidden />
          </span>
        </Link>
      </Reveal>
    </li>
  );
}

function EmptyState(): ReactElement {
  return (
    <div className="rounded-[2rem] border border-dashed border-line bg-card/60 px-6 py-16 text-center md:py-24">
      <p className="label text-muted">No notes yet</p>
      <p className="display mx-auto mt-4 max-w-xl text-3xl text-balance md:text-4xl">
        The next essay is still taking shape.
      </p>
      <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
        New writing on software, applied AI and connected systems will appear here. In the meantime, the work is a
        good place to look.
      </p>
      <Link
        href="/work"
        className="mt-8 inline-flex items-center gap-2 border-b border-current pb-1 font-medium"
      >
        <Roll>See the work</Roll>
        <ArrowUpRight size={18} aria-hidden />
      </Link>
    </div>
  );
}

export function Writing({ articles }: { articles: readonly Article[] }): ReactElement {
  const leadIndex = Math.max(
    articles.findIndex((article) => article.featured),
    0,
  );
  const lead = articles[leadIndex];
  const rest = articles
    .map((article, index) => ({ article, index }))
    .filter(({ index }) => index !== leadIndex);

  const counts: Record<DisciplineGroupId, number> = { digital: 0, systems: 0 };
  for (const article of articles) counts[article.group] += 1;

  return (
    <section id="writing" className="pt-4 pb-20 md:pt-8 md:pb-32">
      <div className="shell">
        <SectionHeading
          index="04"
          label="Notes & thinking"
          title="Ideas, in"
          accent="practice."
          accentItalic={false}
          divider={false}
        >
          Field notes on building software, applied AI and connected systems — what worked, what didn’t, and why.
        </SectionHeading>

        {articles.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="mb-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-current/15 pb-4 md:mb-14">
              <p className="label flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
                {(["digital", "systems"] as const).map((group) => (
                  <span key={group} className="flex items-center gap-2">
                    <span className={`size-1.5 rounded-full ${GROUP[group].dot}`} aria-hidden />
                    <span>{GROUP[group].label}</span>
                    <span className="text-muted">{padCount(counts[group])}</span>
                  </span>
                ))}
              </p>
              <div className="flex items-center gap-6">
                <p className="label text-muted">
                  {padCount(articles.length)} {articles.length === 1 ? "note" : "notes"}
                </p>
                <a
                  href="/rss.xml"
                  className="label inline-flex items-center gap-2 text-muted transition-colors hover:text-ember"
                >
                  <Rss size={13} aria-hidden />
                  RSS
                </a>
              </div>
            </div>

            <FeaturedArticle article={lead} index={leadIndex} />

            {rest.length > 0 ? (
              <ul className="mt-14 border-t border-current/15 md:mt-20">
                {rest.map(({ article, index }) => (
                  <ArticleRow key={article.slug} article={article} index={index} />
                ))}
              </ul>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
