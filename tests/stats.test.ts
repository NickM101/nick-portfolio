import { describe, expect, it } from "vitest";
import { buildSiteStats, countWords, WORDS_PER_CUP } from "@/lib/stats";
import type { Article, Project } from "@/content/types";

function article(overrides: Partial<Article>): Article {
  return {
    id: overrides.id ?? "article",
    slug: overrides.slug ?? "note",
    title: overrides.title ?? "A note",
    topic: overrides.topic ?? "Engineering",
    group: "digital",
    status: "published",
    workflowState: "published",
    excerpt: "",
    body: overrides.body ?? "",
    coverUrl: null,
    coverAlt: "",
    heroCaption: "",
    heroCredit: "",
    transcriptUrl: null,
    tags: [],
    featured: false,
    publishedAt: overrides.publishedAt ?? "2026-01-10T09:00:00.000Z",
    embargoUntil: null,
    expiresAt: null,
    lastReviewedAt: null,
    seoTitle: null,
    seoDescription: null,
    canonicalUrl: null,
    seoKeywords: [],
    robotsIndex: true,
    robotsFollow: true,
    maxSnippet: null,
    maxImagePreview: "large",
    ogTitle: null,
    ogDescription: null,
    ogImage: null,
    twitterCard: "summary_large_image",
    schemaType: "Article",
    alternativeHeadline: null,
    aboutEntities: [],
    mentionsEntities: [],
    publisherName: null,
    publisherLogo: null,
    contentType: "blog",
    locale: "en-US",
    translationGroupId: null,
    machineTranslated: false,
    disclosureType: "editorial",
    forwardLooking: false,
    jurisdictionRestrictions: [],
    authorId: "owner",
    reviewerId: "owner",
    approvedAt: null,
    approvalNotes: null,
    businessUnit: "",
    region: "",
    createdAt: "2025-11-13T08:00:00.000Z",
    updatedAt: overrides.updatedAt ?? "2025-11-13T08:00:00.000Z",
    readingMinutes: overrides.readingMinutes ?? 3,
    ...overrides,
  };
}

function project(overrides: Partial<Project>): Project {
  return {
    id: overrides.id ?? "project",
    slug: overrides.slug ?? "project",
    title: overrides.title ?? "A project",
    category: overrides.category ?? "Software Engineering",
    group: "digital",
    summary: "",
    body: "",
    tags: [],
    art: "dashboard",
    coverUrl: null,
    coverAlt: "",
    status: "published",
    featured: overrides.featured ?? false,
    sortOrder: 0,
    role: "",
    timeline: "",
    team: "",
    liveUrl: null,
    repoUrl: null,
    isPlaceholder: false,
    facts: [],
    outline: [],
    systemPath: [],
    engineeringNotes: [],
    publishedAt: "2026-01-10T09:00:00.000Z",
    seoTitle: null,
    seoDescription: null,
    createdAt: "2025-11-13T08:00:00.000Z",
    updatedAt: overrides.updatedAt ?? "2025-11-13T08:00:00.000Z",
    ...overrides,
  };
}

describe("stats", () => {
  it("counts words that contain letters or digits", () => {
    expect(countWords("## Heading\n\nSome **bold** copy — and a dash.")).toBe(7);
    expect(countWords("   ")).toBe(0);
  });

  it("aggregates writing, work and site numbers from published content", () => {
    const content = {
      articles: [
        article({
          id: "a1",
          slug: "first",
          title: "First note",
          topic: "Engineering",
          body: "word ".repeat(1000),
          readingMinutes: 5,
          publishedAt: "2026-01-10T09:00:00.000Z",
          updatedAt: "2026-02-01T09:00:00.000Z",
        }),
        article({
          id: "a2",
          slug: "second",
          title: "Second note",
          topic: "AI",
          body: "word ".repeat(500),
          readingMinutes: 3,
          publishedAt: "2026-06-10T09:00:00.000Z",
          updatedAt: "2026-06-11T09:00:00.000Z",
        }),
        article({
          id: "a3",
          slug: "third",
          title: "Third note",
          topic: "Engineering",
          body: "word ".repeat(250),
          readingMinutes: 2,
          publishedAt: "2026-12-20T09:00:00.000Z",
          updatedAt: "2026-12-20T09:00:00.000Z",
        }),
      ],
      projects: [
        project({ id: "p1", slug: "one", category: "Applied AI", featured: true }),
        project({ id: "p2", slug: "two", category: "Applied AI" }),
        project({ id: "p3", slug: "three", category: "Software Engineering" }),
      ],
      about: { lede: "", paragraphs: [], timeline: [], offClock: [], toolbox: ["TypeScript", "SQL", "React"] },
    };

    const stats = buildSiteStats(content, 4, new Date("2026-12-31T12:00:00.000Z"));

    expect(stats.writing.articles).toBe(3);
    expect(stats.writing.words).toBe(1750);
    expect(stats.writing.readingMinutes).toBe(10);
    expect(stats.writing.averageWords).toBe(583);
    expect(stats.writing.coffeeCups).toBe(Math.round(1750 / WORDS_PER_CUP));
    expect(stats.writing.topics).toEqual([
      { label: "Engineering", count: 2, share: 2 / 3 },
      { label: "AI", count: 1, share: 1 / 3 },
    ]);
    expect(stats.writing.longest).toEqual({ title: "First note", slug: "first", words: 1000 });
    expect(stats.writing.latest?.slug).toBe("third");

    expect(stats.work.projects).toBe(3);
    expect(stats.work.featured).toBe(1);
    expect(stats.work.categories[0]).toEqual({ label: "Applied AI", count: 2, share: 2 / 3 });

    expect(stats.site.messages).toBe(4);
    expect(stats.site.toolbox).toBe(3);
    expect(stats.site.firstPublishedAt).toBe("2026-01-10T09:00:00.000Z");
    expect(stats.site.daysPublishing).toBe(355);
    expect(stats.site.lastUpdatedAt).toBe("2026-12-20T09:00:00.000Z");

    expect(stats.activity.weeks).toHaveLength(53);
    expect(stats.activity.totalInWindow).toBe(3);
    expect(stats.activity.weeks.flatMap((week) => week.cells)).toHaveLength(371);
  });

  it("handles an empty site and future days in the activity graph", () => {
    const stats = buildSiteStats(
      { articles: [], projects: [], about: { lede: "", paragraphs: [], timeline: [], offClock: [], toolbox: [] } },
      0,
      new Date("2026-12-31T12:00:00.000Z"),
    );

    expect(stats.writing.articles).toBe(0);
    expect(stats.writing.coffeeCups).toBe(0);
    expect(stats.writing.longest).toBeNull();
    expect(stats.writing.latest).toBeNull();
    expect(stats.site.daysPublishing).toBe(0);
    expect(stats.activity.totalInWindow).toBe(0);

    const cells = stats.activity.weeks.flatMap((week) => week.cells);
    expect(cells.some((day) => day.future)).toBe(true);
    expect(cells.filter((day) => !day.future)).toHaveLength(368);
  });
});
