import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Rss, X } from "lucide-react";
import type { Article, DisciplineGroupId } from "@/content/types";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";
import { SectionHeading } from "../ui/section-heading";

const GROUP: Record<DisciplineGroupId, { label: string; dot: string; text: string }> = {
  digital: { label: "Digital", dot: "bg-ember", text: "text-ember" },
  systems: { label: "Systems", dot: "bg-forest", text: "text-forest" },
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

/** Card cover art: uploaded image when present, otherwise a group-toned abstract field. */
function CardArt({ article, index }: { article: Article; index: number }): ReactElement {
  if (article.coverUrl) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-paper-deep">
        <Image
          src={article.coverUrl}
          alt=""
          fill
          unoptimized
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const variant = index % 3;

  if (variant === 0) {
    const surface =
      article.group === "digital"
        ? "bg-[radial-gradient(130%_150%_at_15%_10%,#f7d9c3_0%,#e59a68_25%,#a83a14_52%,#2a130c_85%)]"
        : "bg-[radial-gradient(130%_150%_at_15%_10%,#d7ebe0_0%,#85b7a2_25%,#1f4d40_52%,#0c1a15_85%)]";
    return (
      <div aria-hidden className={`relative aspect-[16/10] overflow-hidden rounded-2xl ${surface}`}>
        <div className="absolute -top-1/2 right-[-15%] size-[120%] rounded-full bg-night/60 blur-3xl" />
        <div className="grid-paper absolute inset-0 text-paper opacity-[0.08]" />
        <div className="absolute inset-0 bg-gradient-to-tr from-night/45 via-transparent to-paper/10" />
        <span className="label absolute bottom-4 left-4 text-paper/70">{article.topic}</span>
      </div>
    );
  }

  if (variant === 1) {
    return (
      <div aria-hidden className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-night">
        <div className="absolute inset-0 bg-[radial-gradient(100%_140%_at_25%_80%,#f1c15a_0%,#cf6b2c_24%,#4a1d12_52%,#160d09_78%)]" />
        <div className="absolute -top-1/4 -left-[8%] size-[85%] rounded-full bg-[#f6d37a]/70 blur-3xl" />
        <div className="absolute right-[4%] bottom-[-35%] size-[75%] rounded-full bg-night/80 blur-3xl" />
        <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-night/70 to-transparent" />
        <span className="label absolute bottom-4 left-4 text-paper/75">{article.topic}</span>
      </div>
    );
  }

  return (
    <div aria-hidden className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-night">
      <div className="absolute inset-0 bg-[linear-gradient(140deg,#18211e_0%,#0e1513_45%,#06100f_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_28%,rgb(156_199_176/0.4),transparent_52%)]" />
      <div className="absolute top-1/2 left-1/2 h-[58%] w-[52%] -translate-x-1/2 -translate-y-1/2 -rotate-6">
        <span className="absolute top-0 left-[8%] h-[9%] w-[84%] rounded-full bg-paper/90 blur-[0.5px]" />
        <span className="absolute top-[14%] left-0 h-[7%] w-[92%] rounded-full bg-paper/60 blur-[0.5px]" />
        <span className="absolute top-[27%] left-[10%] h-[8%] w-[78%] rounded-full bg-paper/80 blur-[0.5px]" />
        <span className="absolute top-[41%] left-[4%] h-[6%] w-[88%] rounded-full bg-paper/50 blur-[0.5px]" />
        <span className="absolute top-[53%] left-[14%] h-[8%] w-[72%] rounded-full bg-paper/75 blur-[0.5px]" />
        <span className="absolute top-[67%] left-[6%] h-[7%] w-[80%] rounded-full bg-paper/55 blur-[0.5px]" />
        <span className="absolute top-[80%] left-[18%] h-[6%] w-[64%] rounded-full bg-paper/40 blur-[0.5px]" />
      </div>
      <span className="label absolute bottom-4 left-4 text-paper/75">{article.topic}</span>
    </div>
  );
}

function ArticleCard({ article, index }: { article: Article; index: number }): ReactElement {
  return (
    <Reveal delay={Math.min(index, 2) * 0.08} className="h-full">
      <article className="group relative h-full overflow-hidden rounded-[1.75rem] border border-line bg-card transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-[0_28px_55px_-45px_rgb(29_23_18/0.55)]">
        <Link href={`/writing/${article.slug}`} className="flex h-full flex-col p-4 sm:p-5">
          <CardArt article={article} index={index} />
          <div className="flex flex-1 flex-col px-1 pt-5 pb-1 md:pt-6">
            <p className="label flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
              <span className={`flex items-center gap-2 ${GROUP[article.group].text}`}>
                <span className={`size-1.5 rounded-full ${GROUP[article.group].dot}`} aria-hidden />
                {article.topic}
              </span>
              <span>{article.readingMinutes} min read</span>
            </p>
            <h3 className="display mt-3 text-balance text-[1.65rem] leading-[1.08] transition-colors group-hover:text-ember md:text-[1.85rem]">
              {article.title}
            </h3>
            <p className="mt-3 leading-relaxed text-muted">{article.excerpt}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-ember">
              Read note
              <ArrowUpRight
                size={15}
                aria-hidden
                className="transition-transform duration-500 ease-out-expo group-hover:rotate-45"
              />
            </span>
          </div>
        </Link>
      </article>
    </Reveal>
  );
}

function CategoryBar({
  tags,
  activeTag,
}: {
  tags: readonly string[];
  activeTag?: string | null;
}): ReactElement {
  const hasUnlistedActive =
    Boolean(activeTag) && !tags.some((tag) => tag.toLowerCase() === activeTag?.toLowerCase());

  return (
    <div className="border-b border-line px-5 pt-7 pb-6 sm:px-8 md:px-10 md:pt-9 md:pb-7">
      <h3 className="text-base font-semibold tracking-tight">Categories</h3>
      <nav aria-label="Filter writing by tag" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          href="/writing"
          aria-current={!activeTag ? "page" : undefined}
          className={`label border-b-2 pb-1 transition-colors ${
            !activeTag ? "border-ember text-ink" : "border-transparent text-muted hover:text-ink"
          }`}
        >
          All
        </Link>
        {hasUnlistedActive && activeTag ? (
          <Link
            href={`/writing?tag=${encodeURIComponent(activeTag)}`}
            aria-current="page"
            className="label inline-flex items-center gap-1.5 border-b-2 border-ember pb-1 text-ink"
          >
            {activeTag}
            <X size={12} aria-hidden />
          </Link>
        ) : null}
        {tags.map((tag) => {
          const active = activeTag?.toLowerCase() === tag.toLowerCase();
          return (
            <Link
              key={tag}
              href={`/writing?tag=${encodeURIComponent(tag)}`}
              aria-current={active ? "page" : undefined}
              className={`label border-b-2 pb-1 transition-colors ${
                active ? "border-ember text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {tag}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function ArticleRow({ article, index }: { article: Article; index: number }): ReactElement {
  const published = formatDate(article.publishedAt);

  return (
    <li className="border-b border-line last:border-b-0">
      <Reveal delay={Math.min(index, 4) * 0.05}>
        <Link
          href={`/writing/${article.slug}`}
          className="group grid gap-4 px-5 py-7 transition-colors hover:bg-card/70 sm:px-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-0 md:px-10 md:py-9"
        >
          <div className="flex flex-col gap-1.5 md:border-r md:border-line md:pr-6">
            <span className="font-mono text-xs tracking-wide text-muted uppercase">
              {published || "Undated"}
            </span>
            <span className="font-mono text-xs tracking-wide text-muted uppercase">
              {article.readingMinutes} min read
            </span>
            <span className={`label mt-2 flex items-center gap-2 ${GROUP[article.group].text}`}>
              <span className={`size-1.5 rounded-full ${GROUP[article.group].dot}`} aria-hidden />
              {article.topic}
            </span>
          </div>
          <div className="min-w-0 md:pl-8 lg:pl-10">
            <h3 className="display text-2xl leading-tight transition-colors group-hover:text-ember md:text-[1.85rem]">
              {article.title}
            </h3>
            <p className="mt-3 max-w-3xl leading-relaxed text-muted">{article.excerpt}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ember">
              Read more
              <ChevronRight
                size={15}
                aria-hidden
                className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
              />
            </span>
          </div>
        </Link>
      </Reveal>
    </li>
  );
}

function ArchiveEmpty({ activeTag }: { activeTag?: string | null }): ReactElement {
  return (
    <div className="px-6 py-16 text-center md:py-24">
      <p className="label text-muted">{activeTag ? "Nothing tagged yet" : "No notes yet"}</p>
      <p className="display mx-auto mt-4 max-w-xl text-balance text-3xl md:text-4xl">
        {activeTag ? `No notes tagged “${activeTag}”.` : "The next essay is still taking shape."}
      </p>
      <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
        {activeTag
          ? "Try another category above, or browse every note in the archive."
          : "New writing on software, applied AI and connected systems will appear here. In the meantime, the work is a good place to look."}
      </p>
      <Link
        href={activeTag ? "/writing" : "/work"}
        className="mt-8 inline-flex items-center gap-2 border-b border-current pb-1 font-medium"
      >
        <Roll>{activeTag ? "All writing" : "See the work"}</Roll>
        <ArrowUpRight size={18} aria-hidden />
      </Link>
    </div>
  );
}

export function Writing({
  articles,
  activeTag,
  tags = [],
}: {
  articles: readonly Article[];
  activeTag?: string | null;
  tags?: readonly string[];
}): ReactElement {
  const featured = articles.slice(0, 3);

  const counts: Record<DisciplineGroupId, number> = { digital: 0, systems: 0 };
  for (const article of articles) counts[article.group] += 1;

  const heading = (
    <SectionHeading
      index="04"
      label="Notes & thinking"
      title="Ideas, in"
      accent="practice."
      accentItalic={false}
      divider={false}
    >
      Practical notes from building systems — what I tried, what failed and what I’d do differently next time.
    </SectionHeading>
  );

  return (
    <div className="shell pt-24 pb-24 md:pt-28 md:pb-32">
      {heading}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-current/15 pb-4 md:mb-10">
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

      {featured.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-3">
          {featured.map((article, index) => (
            <ArticleCard key={article.slug} article={article} index={index} />
          ))}
        </div>
      ) : null}

      {tags.length > 0 || articles.length > 0 ? (
        <section
          aria-label="Writing archive"
          className={`overflow-hidden rounded-[1.75rem] border border-line bg-paper ${
            featured.length > 0 ? "mt-6 md:mt-8" : ""
          }`}
        >
          <CategoryBar tags={tags} activeTag={activeTag} />
          {articles.length > 0 ? (
            <ul>
              {articles.map((article, index) => (
                <ArticleRow key={article.slug} article={article} index={index} />
              ))}
            </ul>
          ) : (
            <ArchiveEmpty activeTag={activeTag} />
          )}
        </section>
      ) : (
        <ArchiveEmpty />
      )}
    </div>
  );
}
