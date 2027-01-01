import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, Coffee, FileText, FolderGit2, MessagesSquare, PenLine } from "lucide-react";
import type { SiteStats } from "@/lib/stats";
import { WORDS_PER_CUP } from "@/lib/stats";
import { Reveal } from "../ui/reveal";
import { Roll } from "../ui/roll";

interface StatsProps {
  stats: SiteStats;
  firstName: string;
}

const numberFormat = new Intl.NumberFormat("en-US");

function formatNumber(value: number): string {
  return numberFormat.format(value);
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date);
}

function formatDayLabel(key: string): string {
  const date = new Date(`${key}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date);
}

const card = "relative overflow-hidden rounded-[2rem] p-7 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-9";
const cardLabel = "label flex items-center gap-2 text-muted";
const bigNumber = "display text-[clamp(3rem,7vw,5.25rem)] leading-[0.9]";

function TopicBars({ topics }: { topics: SiteStats["writing"]["topics"] }): ReactElement {
  const max = Math.max(1, ...topics.map((topic) => topic.count));
  return (
    <ul className="mt-7 flex flex-col gap-4">
      {topics.map((topic) => (
        <li key={topic.label} className="group">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="font-medium">{topic.label}</span>
            <span className="font-mono text-xs text-muted tabular-nums">
              {topic.count} {topic.count === 1 ? "note" : "notes"} · {Math.round(topic.share * 100)}%
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/8">
            <div
              className="h-full rounded-full bg-ember transition-[width] duration-700 ease-out-expo"
              style={{ width: `${Math.max(6, (topic.count / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function ActivityGraph({ activity }: { activity: SiteStats["activity"] }): ReactElement {
  const levelClass: Record<number, string> = {
    0: "bg-ink/8",
    1: "bg-forest/25",
    2: "bg-forest/50",
    3: "bg-forest/75",
    4: "bg-forest",
  };

  return (
    <div className="mt-7 overflow-x-auto pb-2">
      <div className="min-w-[46rem]">
        <div className="flex gap-1">
          {activity.weeks.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-1 flex-col gap-1">
              <span className="label h-4 text-[0.6rem] leading-none text-muted/80">{week.monthLabel ?? ""}</span>
              {week.cells.map((day) => (
                <span
                  key={day.date}
                  title={`${formatDayLabel(day.date)} — ${day.count} ${day.count === 1 ? "note" : "notes"} published`}
                  aria-hidden={day.count === 0 && day.future}
                  className={`aspect-square w-full rounded-[3px] ${day.future ? "opacity-0" : levelClass[day.level]}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
          <span>
            {activity.totalInWindow} {activity.totalInWindow === 1 ? "note" : "notes"} published in the last 12 months
          </span>
          <span className="inline-flex items-center gap-1.5" aria-label="Activity scale">
            Less
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} aria-hidden className={`size-2.5 rounded-[2px] ${levelClass[level]}`} />
            ))}
            More
          </span>
        </div>
      </div>
    </div>
  );
}

export function Stats({ stats, firstName }: StatsProps): ReactElement {
  const { writing, work, site, activity } = stats;

  return (
    <div className="shell pt-8 pb-16 md:pt-12 md:pb-24">
      <Reveal>
        <header className="max-w-4xl">
          <p className="label flex items-center gap-3 text-muted">
            <span aria-hidden className="size-2 rounded-full bg-ember" />
            By the numbers
          </p>
          <h1 className="display mt-6 text-balance text-[clamp(2.75rem,7vw,5.75rem)]">
            A few numbers behind <span className="font-normal text-ember">the site.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">
            Everything here is counted from what {firstName} has published — notes, case studies and the
            conversations that came through the contact form. No tracking, no third-party analytics.
          </p>
        </header>
      </Reveal>

      <div className="mt-12 grid gap-5 md:mt-16 md:grid-cols-12 md:gap-6">
        {/* Coffee consumed — the playful headline number */}
        <Reveal className="md:col-span-7">
          <section aria-labelledby="stats-coffee" className={`${card} h-full bg-night text-paper`}>
            <div aria-hidden className="grid-paper pointer-events-none absolute inset-0 text-paper opacity-[0.05]" />
            <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-ember/20 blur-3xl" />
            <div className="relative flex h-full flex-col">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="stats-coffee" className="label text-paper/55">
                    Coffee consumed
                  </h2>
                  <p className={bigNumber}>
                    ~{formatNumber(writing.coffeeCups)} <span className="font-sans text-2xl font-normal tracking-normal text-paper/70">cups</span>
                  </p>
                </div>
                <span className="grid size-14 shrink-0 place-items-center rounded-full border border-paper/15 bg-paper/5 text-ember-soft">
                  <Coffee size={26} aria-hidden />
                </span>
              </div>
              <p className="mt-5 max-w-md leading-relaxed text-paper/70">
                Estimated fuel for {formatNumber(writing.words)} published words, at roughly one cup per{" "}
                {WORDS_PER_CUP} words.
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-paper/15 pt-6 text-sm text-paper/65 md:mt-12">
                <span>
                  <strong className="font-medium text-paper">{formatNumber(writing.articles)}</strong>{" "}
                  {writing.articles === 1 ? "note" : "notes"}
                </span>
                <span>
                  <strong className="font-medium text-paper">{formatNumber(writing.readingMinutes)}</strong> min reading
                </span>
                <span>
                  <strong className="font-medium text-paper">{formatNumber(writing.averageWords)}</strong> words on average
                </span>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Writing at a glance */}
        <Reveal className="md:col-span-5" delay={0.05}>
          <section aria-labelledby="stats-writing" className={`${card} flex h-full flex-col bg-card`}>
            <h2 id="stats-writing" className={cardLabel}>
              <FileText size={14} aria-hidden />
              Writing
            </h2>
            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-7">
              <div>
                <dt className="label text-[0.62rem] text-muted">Published notes</dt>
                <dd className="display mt-1 text-5xl tabular-nums">{formatNumber(writing.articles)}</dd>
              </div>
              <div>
                <dt className="label text-[0.62rem] text-muted">Words written</dt>
                <dd className="display mt-1 text-5xl tabular-nums">{formatNumber(writing.words)}</dd>
              </div>
              <div>
                <dt className="label text-[0.62rem] text-muted">Reading time</dt>
                <dd className="display mt-1 text-5xl tabular-nums">
                  {formatNumber(writing.readingMinutes)}
                  <span className="ml-1 font-sans text-xl font-normal text-muted">min</span>
                </dd>
              </div>
              <div>
                <dt className="label text-[0.62rem] text-muted">Avg. read</dt>
                <dd className="display mt-1 text-5xl tabular-nums">
                  {formatNumber(writing.averageReadingMinutes)}
                  <span className="ml-1 font-sans text-xl font-normal text-muted">min</span>
                </dd>
              </div>
            </dl>
            {writing.longest ? (
              <p className="mt-auto border-t border-line pt-5 text-sm leading-relaxed text-muted">
                Longest note:{" "}
                <Link href={`/writing/${writing.longest.slug}`} className="font-medium text-ink underline decoration-line underline-offset-4 hover:text-ember">
                  {writing.longest.title}
                </Link>{" "}
                ({formatNumber(writing.longest.words)} words)
              </p>
            ) : null}
          </section>
        </Reveal>

        {/* Publishing activity heatmap */}
        <Reveal className="md:col-span-12" delay={0.05}>
          <section aria-labelledby="stats-activity" className={`${card} bg-card`}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="stats-activity" className={cardLabel}>
                  <PenLine size={14} aria-hidden />
                  Publishing activity
                </h2>
                <p className="mt-2 text-sm text-muted">A year of notes, shown week by week.</p>
              </div>
              <Link
                href="/writing"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-ember"
              >
                <Roll>Read the writing</Roll>
                <ArrowUpRight size={15} aria-hidden />
              </Link>
            </div>
            <ActivityGraph activity={activity} />
          </section>
        </Reveal>

        {/* Topics */}
        <Reveal className="md:col-span-5" delay={0.05}>
          <section aria-labelledby="stats-topics" className={`${card} h-full bg-card`}>
            <h2 id="stats-topics" className={cardLabel}>
              Topics
            </h2>
            <p className="mt-2 text-sm text-muted">Where the notes tend to land.</p>
            {writing.topics.length > 0 ? (
              <TopicBars topics={writing.topics} />
            ) : (
              <p className="mt-7 text-sm text-muted">No published notes yet.</p>
            )}
          </section>
        </Reveal>

        {/* Work */}
        <Reveal className="md:col-span-4" delay={0.05}>
          <section aria-labelledby="stats-work" className={`${card} flex h-full flex-col bg-card`}>
            <h2 id="stats-work" className={cardLabel}>
              <FolderGit2 size={14} aria-hidden />
              Work
            </h2>
            <p className="display mt-6 text-[clamp(2.75rem,5vw,4rem)] leading-none tabular-nums">
              {formatNumber(work.projects)}
              <span className="ml-2 font-sans text-xl font-normal tracking-normal text-muted">
                {work.projects === 1 ? "case study" : "case studies"}
              </span>
            </p>
            <p className="mt-3 text-sm text-muted">
              {work.featured} featured on the home page.
            </p>
            {work.categories.length > 0 ? (
              <ul className="mt-auto flex flex-col gap-2 border-t border-line pt-5 text-sm">
                {work.categories.map((category) => (
                  <li key={category.label} className="flex items-baseline justify-between gap-4">
                    <span>{category.label}</span>
                    <span className="font-mono text-xs text-muted tabular-nums">{category.count}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <Link
              href="/work"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-ember"
            >
              <Roll>Browse the work</Roll>
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </section>
        </Reveal>

        {/* Site footprint */}
        <Reveal className="md:col-span-3" delay={0.1}>
          <section aria-labelledby="stats-site" className={`${card} flex h-full flex-col bg-card`}>
            <h2 id="stats-site" className={cardLabel}>
              <MessagesSquare size={14} aria-hidden />
              The site
            </h2>
            <dl className="mt-6 flex flex-col gap-6">
              <div>
                <dt className="label text-[0.62rem] text-muted">Days publishing</dt>
                <dd className="display mt-1 text-4xl tabular-nums">{formatNumber(site.daysPublishing)}</dd>
              </div>
              <div>
                <dt className="label text-[0.62rem] text-muted">Notes received</dt>
                <dd className="display mt-1 text-4xl tabular-nums">{formatNumber(site.messages)}</dd>
              </div>
              <div>
                <dt className="label text-[0.62rem] text-muted">Tools in the box</dt>
                <dd className="display mt-1 text-4xl tabular-nums">{formatNumber(site.toolbox)}</dd>
              </div>
            </dl>
            <dl className="mt-auto grid gap-2 border-t border-line pt-5 text-xs text-muted">
              <div className="flex justify-between gap-3">
                <dt>First note</dt>
                <dd className="font-mono tabular-nums">{formatDate(site.firstPublishedAt)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Last updated</dt>
                <dd className="font-mono tabular-nums">{formatDate(site.lastUpdatedAt)}</dd>
              </div>
            </dl>
          </section>
        </Reveal>
      </div>

      {writing.latest ? (
        <Reveal delay={0.05}>
          <section
            aria-labelledby="stats-latest"
            className="mt-5 flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-paper px-7 py-6 shadow-[inset_0_0_0_1px_var(--color-line)] md:mt-6 md:px-9"
          >
            <div>
              <h2 id="stats-latest" className="label text-muted">
                Latest note · {formatDate(writing.latest.publishedAt)} · {writing.latest.readingMinutes} min read
              </h2>
              <p className="display mt-2 text-2xl md:text-3xl">{writing.latest.title}</p>
            </div>
            <Link
              href={`/writing/${writing.latest.slug}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ember"
            >
              <Roll>Read it</Roll>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </section>
        </Reveal>
      ) : null}

      <p className="mt-8 max-w-2xl text-xs leading-relaxed text-muted">
        Figures are derived from published content and refresh as the site changes. Reading time assumes about 220
        words per minute; coffee assumes one cup per {WORDS_PER_CUP} words.
      </p>
    </div>
  );
}
