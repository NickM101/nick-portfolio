import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, RefreshCw, User } from "lucide-react";
import type { Article } from "@/content/types";
import { ShareButton } from "./share-button";

interface ArticleHeroProps {
  article: Article;
  authorName: string;
  groupLabel: string;
  published: string;
  updated: string;
}

const ART_BACKGROUND: Record<Article["group"], string> = {
  digital: "bg-[radial-gradient(130%_140%_at_82%_8%,#f5bd98_0%,#dd7a45_20%,#a83a14_48%,#32160e_84%)]",
  systems: "bg-[radial-gradient(130%_140%_at_82%_8%,#c2e3d2_0%,#5c9c84_22%,#1f4d40_50%,#0e1e19_86%)]",
};

const GROUP_DOT: Record<Article["group"], string> = {
  digital: "bg-ember-soft",
  systems: "bg-forest-soft",
};

/** Framed editorial cover card: tags, title, summary and meta over cover art or a generated brand field. */
export function ArticleHero({
  article,
  authorName,
  groupLabel,
  published,
  updated,
}: ArticleHeroProps): ReactElement {
  return (
    <figure className="mt-5">
      <div className="relative isolate flex min-h-[32rem] flex-col justify-end overflow-hidden rounded-[2rem] bg-night text-paper shadow-[0_40px_90px_-55px_rgb(29_23_18/0.75)] md:min-h-[36rem] md:rounded-[2.5rem]">
        {article.coverUrl ? (
          <>
            <Image
              src={article.coverUrl}
              alt={article.coverAlt || article.title}
              fill
              unoptimized
              priority
              sizes="(min-width: 1152px) 72rem, 100vw"
              className="object-cover"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-night/15" />
          </>
        ) : (
          <>
            <div aria-hidden className={`absolute inset-0 ${ART_BACKGROUND[article.group]}`} />
            <div aria-hidden className="grid-paper absolute inset-0 text-paper opacity-[0.08]" />
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,rgb(255_255_255/0.18),transparent_55%)]"
            />
            <div
              aria-hidden
              className="absolute -top-12 -right-14 hidden size-[26rem] place-items-center text-paper/30 sm:grid md:size-[30rem]"
            >
              <span className="spin-slow absolute inset-0 rounded-full border border-dashed border-current" />
              <span className="absolute inset-12 rounded-full border border-current/60" />
              <span className="display text-[13rem] leading-none md:text-[16rem]">✳</span>
            </div>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-transparent" />
          </>
        )}

        {/* Hairline frame with corner crosshairs, echoing the studio grid motif. */}
        <div aria-hidden className="pointer-events-none absolute inset-5 hidden text-paper/35 sm:block md:inset-8">
          <span className="absolute inset-y-0 left-4 w-px bg-current opacity-60" />
          <span className="absolute inset-y-0 right-4 w-px bg-current opacity-60" />
          <span className="absolute inset-x-4 top-0 h-px bg-current opacity-60" />
          <span className="absolute inset-x-4 bottom-0 h-px bg-current opacity-60" />
          {[
            "top-0 left-4",
            "top-0 right-4",
            "bottom-0 left-4",
            "bottom-0 right-4",
          ].map((position) => (
            <span
              key={position}
              className={`absolute ${position} font-mono text-[0.72rem] leading-none text-paper/60`}
              style={{ transform: `translate(${position.includes("left") ? "-50%" : "50%"}, ${position.includes("top") ? "-50%" : "50%"})` }}
            >
              +
            </span>
          ))}
        </div>

        <div className="relative z-10 p-6 pt-20 sm:p-10 sm:pt-24 md:p-14 md:pt-28 lg:p-16 lg:pt-32">
          <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-paper/75">
            <span className="flex items-center gap-2 text-paper">
              <span className={`size-1.5 rounded-full ${GROUP_DOT[article.group]}`} aria-hidden />
              {article.topic}
            </span>
            <span aria-hidden className="size-1 rounded-full bg-current opacity-70" />
            <span>{groupLabel}</span>
            <span aria-hidden className="size-1 rounded-full bg-current opacity-70" />
            <span className="capitalize">{article.contentType}</span>
          </p>

          {article.tags.length > 0 ? (
            <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <li key={tag}>
                  <Link
                    href={`/writing?tag=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-paper/35 bg-paper/10 px-3 py-1 font-mono text-[0.68rem] tracking-[0.1em] uppercase backdrop-blur-sm transition-colors hover:bg-paper hover:text-ink"
                  >
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <h1 className="display mt-5 max-w-4xl text-balance text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.02] text-paper">
            {article.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/85 md:text-xl">{article.excerpt}</p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-paper/20 pt-5">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-paper/80">
              <li className="flex items-center gap-2">
                <User size={15} aria-hidden className="text-paper/60" />
                <span className="sr-only">Author</span>
                {authorName}
              </li>
              {published ? (
                <li className="flex items-center gap-2">
                  <Calendar size={15} aria-hidden className="text-paper/60" />
                  <span className="sr-only">Published</span>
                  <time dateTime={article.publishedAt ?? undefined}>{published}</time>
                </li>
              ) : null}
              {updated ? (
                <li className="flex items-center gap-2">
                  <RefreshCw size={15} aria-hidden className="text-paper/60" />
                  <span className="sr-only">Updated</span>
                  <time dateTime={article.updatedAt}>{updated}</time>
                </li>
              ) : null}
              <li className="flex items-center gap-2">
                <Clock size={15} aria-hidden className="text-paper/60" />
                {article.readingMinutes} min read
              </li>
            </ul>
            <ShareButton tone="dark" />
          </div>
        </div>
      </div>

      {article.heroCaption || article.heroCredit ? (
        <figcaption className="mt-3 flex flex-wrap gap-x-3 text-xs text-muted">
          {article.heroCaption ? <span>{article.heroCaption}</span> : null}
          {article.heroCredit ? <span className="italic">Credit: {article.heroCredit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
