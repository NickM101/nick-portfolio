import type { Article, Project, SiteContent } from "@/content/types";

/** Counting words the way a reader would: tokens that contain at least one letter or digit. */
export function countWords(markdown: string): number {
  return markdown
    .trim()
    .split(/\s+/)
    .filter((token) => /[A-Za-z0-9]/.test(token)).length;
}

export interface StatsTopic {
  label: string;
  count: number;
  share: number;
}

export interface StatsCategory {
  label: string;
  count: number;
  share: number;
}

export interface StatsDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  /** Days after today are rendered as empty placeholders. */
  future: boolean;
}

export interface StatsWeek {
  cells: StatsDay[];
  monthLabel: string | null;
}

export interface SiteStats {
  writing: {
    articles: number;
    words: number;
    readingMinutes: number;
    averageWords: number;
    averageReadingMinutes: number;
    coffeeCups: number;
    topics: StatsTopic[];
    longest: { title: string; slug: string; words: number } | null;
    latest: { title: string; slug: string; publishedAt: string | null; readingMinutes: number } | null;
  };
  work: {
    projects: number;
    featured: number;
    categories: StatsCategory[];
  };
  site: {
    messages: number;
    toolbox: number;
    daysPublishing: number;
    firstPublishedAt: string | null;
    lastUpdatedAt: string | null;
  };
  activity: {
    weeks: StatsWeek[];
    totalInWindow: number;
  };
}

/** Cups are a rough editorial unit: one per 500 words. */
export const WORDS_PER_CUP = 500;

function toUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function mondayOfWeek(date: Date): Date {
  const day = date.getUTCDay();
  const offset = day === 0 ? -6 : 1 - day;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + offset));
}

function share(count: number, total: number): number {
  return total > 0 ? count / total : 0;
}

function rankCounts(values: readonly string[]): { label: string; count: number; share: number }[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const label = value.trim();
    if (!label) continue;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((sum, value) => sum + value, 0);
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count, share: share(count, total) }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function buildActivity(
  articles: readonly Article[],
  now: Date,
): { weeks: StatsWeek[]; totalInWindow: number } {
  const today = startOfUtcDay(now);
  const currentWeekStart = mondayOfWeek(today);
  const weekCount = 53;
  const firstWeekStart = new Date(currentWeekStart);
  firstWeekStart.setUTCDate(firstWeekStart.getUTCDate() - (weekCount - 1) * 7);

  const publishedByDay = new Map<string, number>();
  for (const article of articles) {
    if (!article.publishedAt) continue;
    const date = new Date(article.publishedAt);
    if (Number.isNaN(date.getTime())) continue;
    const key = toUtcDateKey(date);
    publishedByDay.set(key, (publishedByDay.get(key) ?? 0) + 1);
  }

  const weekStarts: Date[] = [];
  for (let index = 0; index < weekCount; index += 1) {
    const start = new Date(firstWeekStart);
    start.setUTCDate(start.getUTCDate() + index * 7);
    weekStarts.push(start);
  }

  let previousMonth: number | null = null;
  let totalInWindow = 0;
  const weeks: StatsWeek[] = weekStarts.map((weekStart) => {
    const cells: StatsDay[] = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const day = new Date(weekStart);
      day.setUTCDate(day.getUTCDate() + dayIndex);
      const key = toUtcDateKey(day);
      const future = day.getTime() > today.getTime();
      const count = future ? 0 : (publishedByDay.get(key) ?? 0);
      totalInWindow += count;
      const level = (count === 0 ? 0 : Math.min(4, count)) as StatsDay["level"];
      cells.push({ date: key, count, level, future });
    }

    const month = weekStart.getUTCMonth();
    let monthLabel: string | null = null;
    if (month !== previousMonth) {
      monthLabel = MONTH_NAMES[month];
      previousMonth = month;
    }

    return { cells, monthLabel };
  });

  return { weeks, totalInWindow };
}

/** Derives every number shown on `/stats` from published content. Pure and deterministic for a given `now`. */
export function buildSiteStats(content: Pick<SiteContent, "articles" | "projects" | "about">, messages: number, now = new Date()): SiteStats {
  const { articles, projects, about } = content;

  const wordsByArticle = articles.map((article) => ({ article, words: countWords(article.body) }));
  const totalWords = wordsByArticle.reduce((sum, item) => sum + item.words, 0);
  const totalReadingMinutes = articles.reduce((sum, article) => sum + article.readingMinutes, 0);
  const articleCount = articles.length;

  const longest = wordsByArticle.reduce<{ title: string; slug: string; words: number } | null>(
    (best, item) => (!best || item.words > best.words ? { title: item.article.title, slug: item.article.slug, words: item.words } : best),
    null,
  );

  const sortedByPublished = [...articles].sort((a, b) => {
    const aTime = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const bTime = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return bTime - aTime;
  });
  const latestArticle = sortedByPublished[0] ?? null;

  const publishDates = articles
    .map((article) => (article.publishedAt ? Date.parse(article.publishedAt) : Number.NaN))
    .filter((value) => !Number.isNaN(value));
  const firstPublishedAt = publishDates.length > 0 ? new Date(Math.min(...publishDates)).toISOString() : null;
  const daysPublishing =
    publishDates.length > 0
      ? Math.max(0, Math.floor((startOfUtcDay(now).getTime() - startOfUtcDay(new Date(Math.min(...publishDates))).getTime()) / 86_400_000))
      : 0;

  const updateDates = [...articles, ...projects]
    .map((item) => Date.parse(item.updatedAt))
    .filter((value) => !Number.isNaN(value));
  const lastUpdatedAt = updateDates.length > 0 ? new Date(Math.max(...updateDates)).toISOString() : null;

  const projectCategories = rankCounts(projects.map((project: Project) => project.category));

  return {
    writing: {
      articles: articleCount,
      words: totalWords,
      readingMinutes: totalReadingMinutes,
      averageWords: articleCount > 0 ? Math.round(totalWords / articleCount) : 0,
      averageReadingMinutes: articleCount > 0 ? Math.round(totalReadingMinutes / articleCount) : 0,
      coffeeCups: Math.round(totalWords / WORDS_PER_CUP),
      topics: rankCounts(articles.map((article) => article.topic)),
      longest,
      latest: latestArticle
        ? {
            title: latestArticle.title,
            slug: latestArticle.slug,
            publishedAt: latestArticle.publishedAt,
            readingMinutes: latestArticle.readingMinutes,
          }
        : null,
    },
    work: {
      projects: projects.length,
      featured: projects.filter((project) => project.featured).length,
      categories: projectCategories,
    },
    site: {
      messages,
      toolbox: about.toolbox.length,
      daysPublishing,
      firstPublishedAt,
      lastUpdatedAt,
    },
    activity: buildActivity(articles, now),
  };
}
