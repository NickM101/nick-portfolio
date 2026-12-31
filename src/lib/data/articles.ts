import { randomUUID } from "node:crypto";
import { and, desc, eq, gt, isNull, lte, ne, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { articles, slugRedirects, type ArticleRow } from "@/db/schema";
import type { Article, ArticleStatus, WorkflowState } from "@/content/types";
import { articleInputSchema, type ArticleInput, type ParsedArticleInput } from "@/lib/validation";
import {
  assertUniqueSlug,
  normalizeSlug,
  normalizeStatusDates,
  parseDateInput,
  readingMinutes,
  toIso,
} from "./shared";

function statusToWorkflow(status: ArticleStatus): WorkflowState {
  if (status === "published") return "published";
  if (status === "scheduled") return "scheduled";
  if (status === "archived") return "archived";
  return "draft";
}

function workflowToStatus(workflow: WorkflowState): ArticleStatus {
  if (workflow === "published") return "published";
  if (workflow === "scheduled") return "scheduled";
  if (workflow === "archived") return "archived";
  return "draft";
}

function parseOptionalDate(value: string | null | undefined): number | null {
  return value?.trim() ? parseDateInput(value) : null;
}

export function mapArticle(row: ArticleRow): Article {
  const workflowState = row.workflowState ?? statusToWorkflow(row.status);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    topic: row.topic,
    group: row.group,
    status: row.status,
    workflowState,
    excerpt: row.excerpt,
    body: row.body,
    coverUrl: row.coverUrl,
    coverAlt: row.coverAlt,
    heroCaption: row.heroCaption ?? "",
    heroCredit: row.heroCredit ?? "",
    transcriptUrl: row.transcriptUrl ?? null,
    tags: row.tags ?? [],
    featured: row.featured,
    publishedAt: toIso(row.publishedAt),
    embargoUntil: toIso(row.embargoUntil),
    expiresAt: toIso(row.expiresAt),
    lastReviewedAt: toIso(row.lastReviewedAt),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    canonicalUrl: row.canonicalUrl,
    seoKeywords: row.seoKeywords ?? [],
    robotsIndex: row.robotsIndex ?? true,
    robotsFollow: row.robotsFollow ?? true,
    maxSnippet: row.maxSnippet ?? null,
    maxImagePreview: row.maxImagePreview ?? "large",
    ogTitle: row.ogTitle,
    ogDescription: row.ogDescription,
    ogImage: row.ogImage,
    twitterCard: row.twitterCard ?? "summary_large_image",
    schemaType: row.schemaType ?? "Article",
    alternativeHeadline: row.alternativeHeadline,
    aboutEntities: row.aboutEntities ?? [],
    mentionsEntities: row.mentionsEntities ?? [],
    publisherName: row.publisherName,
    publisherLogo: row.publisherLogo,
    contentType: row.contentType ?? "blog",
    locale: row.locale ?? "en-US",
    translationGroupId: row.translationGroupId,
    machineTranslated: row.machineTranslated ?? false,
    disclosureType: row.disclosureType ?? "editorial",
    forwardLooking: row.forwardLooking ?? false,
    jurisdictionRestrictions: row.jurisdictionRestrictions ?? [],
    authorId: row.authorId ?? "owner",
    reviewerId: row.reviewerId,
    approvedAt: toIso(row.approvedAt),
    approvalNotes: row.approvalNotes,
    businessUnit: row.businessUnit ?? "",
    region: row.region ?? "",
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
    readingMinutes: readingMinutes(row.body),
  };
}

export async function listArticlesAdmin(): Promise<Article[]> {
  const rows = await getDb().select().from(articles).orderBy(desc(articles.updatedAt));
  return rows.map(mapArticle);
}

export async function getArticleById(id: string): Promise<Article | null> {
  const rows = await getDb().select().from(articles).where(eq(articles.id, id)).limit(1);
  return rows[0] ? mapArticle(rows[0]) : null;
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const rows = await getDb().select().from(articles).where(eq(articles.slug, slug)).limit(1);
  return rows[0] ? mapArticle(rows[0]) : null;
}

/**
 * Published now: includes scheduled articles whose publish time has arrived,
 * excludes embargoed, expired and archived records.
 */
function isLive(now: number) {
  return and(
    or(
      eq(articles.status, "published"),
      and(eq(articles.status, "scheduled"), lte(articles.publishedAt, now)),
    ),
    or(isNull(articles.embargoUntil), lte(articles.embargoUntil, now)),
    or(isNull(articles.expiresAt), gt(articles.expiresAt, now)),
  );
}

export async function listPublishedArticles(): Promise<Article[]> {
  const now = Date.now();
  const rows = await getDb()
    .select()
    .from(articles)
    .where(isLive(now))
    .orderBy(desc(articles.publishedAt));
  return rows.map(mapArticle);
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  const now = Date.now();
  const rows = await getDb()
    .select()
    .from(articles)
    .where(and(eq(articles.slug, slug), isLive(now)))
    .limit(1);
  return rows[0] ? mapArticle(rows[0]) : null;
}

/** Returns the newest public slug a retired URL should redirect to, following any chain. */
export async function resolveArticleRedirect(oldSlug: string): Promise<string | null> {
  const db = getDb();
  let current = oldSlug;
  for (let hops = 0; hops < 5; hops += 1) {
    const rows = await db
      .select({ newSlug: slugRedirects.newSlug })
      .from(slugRedirects)
      .where(and(eq(slugRedirects.kind, "article"), eq(slugRedirects.oldSlug, current)))
      .limit(1);
    const next = rows[0]?.newSlug;
    if (!next) return current === oldSlug ? null : current;
    current = next;
  }
  return current;
}

async function recordSlugChange(oldSlug: string, newSlug: string): Promise<void> {
  const db = getDb();
  await db
    .update(slugRedirects)
    .set({ newSlug })
    .where(and(eq(slugRedirects.kind, "article"), eq(slugRedirects.newSlug, oldSlug), ne(slugRedirects.oldSlug, newSlug)));
  await db
    .insert(slugRedirects)
    .values({ kind: "article", oldSlug, newSlug })
    .onConflictDoUpdate({
      target: [slugRedirects.kind, slugRedirects.oldSlug],
      set: { newSlug, createdAt: Date.now() },
    });
  await db
    .delete(slugRedirects)
    .where(and(eq(slugRedirects.kind, "article"), eq(slugRedirects.oldSlug, newSlug)));
}

function toRowInput(parsed: ParsedArticleInput) {
  const slug = normalizeSlug(parsed.slug);
  const workflowState: WorkflowState = parsed.workflowState ?? statusToWorkflow(parsed.status);
  const status = workflowToStatus(workflowState);
  const publishedAt = parseOptionalDate(parsed.publishedAt);
  const dates = normalizeStatusDates(status, publishedAt);
  return {
    title: parsed.title.trim(),
    slug,
    topic: parsed.topic.trim(),
    group: parsed.group,
    status: dates.status,
    workflowState,
    excerpt: parsed.excerpt.trim(),
    body: parsed.body.trim(),
    coverUrl: parsed.coverUrl,
    coverAlt: parsed.coverAlt.trim(),
    heroCaption: parsed.heroCaption.trim(),
    heroCredit: parsed.heroCredit.trim(),
    transcriptUrl: parsed.transcriptUrl,
    tags: parsed.tags,
    featured: parsed.featured,
    publishedAt: dates.publishedAt,
    embargoUntil: parseOptionalDate(parsed.embargoUntil),
    expiresAt: parseOptionalDate(parsed.expiresAt),
    lastReviewedAt: parseOptionalDate(parsed.lastReviewedAt),
    seoTitle: parsed.seoTitle,
    seoDescription: parsed.seoDescription,
    canonicalUrl: parsed.canonicalUrl?.trim() || `/writing/${slug}`,
    seoKeywords: parsed.seoKeywords,
    robotsIndex: parsed.robotsIndex,
    robotsFollow: parsed.robotsFollow,
    maxSnippet: parsed.maxSnippet,
    maxImagePreview: parsed.maxImagePreview,
    ogTitle: parsed.ogTitle,
    ogDescription: parsed.ogDescription,
    ogImage: parsed.ogImage,
    twitterCard: parsed.twitterCard,
    schemaType: parsed.schemaType,
    alternativeHeadline: parsed.alternativeHeadline,
    aboutEntities: parsed.aboutEntities,
    mentionsEntities: parsed.mentionsEntities,
    publisherName: parsed.publisherName,
    publisherLogo: parsed.publisherLogo,
    contentType: parsed.contentType,
    locale: parsed.locale || "en-US",
    translationGroupId: parsed.translationGroupId,
    machineTranslated: parsed.machineTranslated,
    disclosureType: parsed.disclosureType,
    forwardLooking: parsed.forwardLooking,
    jurisdictionRestrictions: parsed.jurisdictionRestrictions,
    authorId: parsed.authorId.trim() || "owner",
    reviewerId: parsed.reviewerId,
    approvedAt: parseOptionalDate(parsed.approvedAt),
    approvalNotes: parsed.approvalNotes,
    businessUnit: parsed.businessUnit.trim(),
    region: parsed.region.trim(),
  };
}

function normalizeArticleInput(input: ArticleInput): ArticleInput {
  const rawSlug = typeof input.slug === "string" ? input.slug.trim().toLowerCase() : input.slug;
  return {
    ...input,
    slug: rawSlug ? normalizeSlug(rawSlug) : rawSlug,
  };
}

export async function createArticle(input: ArticleInput): Promise<Article> {
  const db = getDb();
  const parsed = articleInputSchema.parse(normalizeArticleInput(input));
  const data = toRowInput(parsed);
  await assertUniqueSlug("articles", data.slug);
  const now = Date.now();
  const id = randomUUID();
  await db.insert(articles).values({ id, ...data, createdAt: now, updatedAt: now });
  await db.delete(slugRedirects).where(and(eq(slugRedirects.kind, "article"), eq(slugRedirects.oldSlug, data.slug)));
  const created = await getArticleById(id);
  if (!created) throw new Error("Article could not be created");
  return created;
}

export async function updateArticle(id: string, input: ArticleInput): Promise<Article> {
  const db = getDb();
  const existing = await getArticleById(id);
  if (!existing) throw new Error("Article not found");
  const parsed = articleInputSchema.parse(normalizeArticleInput(input));
  const data = toRowInput(parsed);
  await assertUniqueSlug("articles", data.slug, id);
  await db
    .update(articles)
    .set({ ...data, updatedAt: Date.now() })
    .where(eq(articles.id, id));
  if (existing.slug !== data.slug) {
    await recordSlugChange(existing.slug, data.slug);
  }
  const updated = await getArticleById(id);
  if (!updated) throw new Error("Article could not be updated");
  return updated;
}

export async function deleteArticle(id: string): Promise<void> {
  await getDb().delete(articles).where(eq(articles.id, id));
}

export async function countArticles(): Promise<{ total: number; published: number; drafts: number }> {
  const rows = await getDb()
    .select({ status: articles.status, total: sql<number>`count(*)` })
    .from(articles)
    .groupBy(articles.status);
  const counts = { total: 0, published: 0, drafts: 0 };
  for (const row of rows) {
    counts.total += Number(row.total);
    if (row.status === "published") counts.published += Number(row.total);
    else counts.drafts += Number(row.total);
  }
  return counts;
}
