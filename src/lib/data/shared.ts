
import { and, eq, ne } from "drizzle-orm";
import { getDb } from "@/db";
import { articles, projects } from "@/db/schema";
import type { ContentStatus } from "@/content/types";
import type { ArticleStatus } from "@/content/types";
import { slugify, SLUG_PATTERN } from "@/lib/validation";

export function toIso(ms: number | null | undefined): string | null {
  if (ms === null || ms === undefined) return null;
  return new Date(ms).toISOString();
}

export function readingMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function parseDateInput(value: string | null | undefined): number | null {
  if (!value?.trim()) return null;
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) throw new ContentError("Enter a valid publish date.");
  return parsed;
}

export function normalizeStatusDates(
  status: ContentStatus,
  publishedAt: number | null,
): { status: ContentStatus; publishedAt: number | null };
export function normalizeStatusDates(
  status: ArticleStatus,
  publishedAt: number | null,
): { status: ArticleStatus; publishedAt: number | null };
export function normalizeStatusDates(
  status: ArticleStatus,
  publishedAt: number | null,
): { status: ArticleStatus; publishedAt: number | null } {
  if (status === "published") {
    return { status, publishedAt: publishedAt ?? Date.now() };
  }
  if (status === "scheduled") {
    if (publishedAt === null) throw new ContentError("Scheduled content needs a publish date.");
    return { status, publishedAt };
  }
  if (status === "archived") {
    return { status, publishedAt };
  }
  return { status: "draft", publishedAt };
}

export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentError";
  }
}

export function normalizeSlug(value: string): string {
  const slug = value.trim().toLowerCase();
  if (!SLUG_PATTERN.test(slug)) {
    throw new ContentError("Slugs use lowercase letters, numbers and single hyphens only.");
  }
  return slug;
}

export function suggestSlug(value: string): string {
  return slugify(value) || "untitled";
}

/** Throws a readable error when another row in the table already uses the slug. */
export async function assertUniqueSlug(
  table: "articles" | "projects",
  slug: string,
  excludeId?: string,
): Promise<void> {
  const db = getDb();
  if (table === "articles") {
    const rows = await db
      .select({ id: articles.id })
      .from(articles)
      .where(excludeId ? and(eq(articles.slug, slug), ne(articles.id, excludeId)) : eq(articles.slug, slug))
      .limit(1);
    if (rows.length > 0) throw new ContentError("That slug is already in use by another article.");
  } else {
    const rows = await db
      .select({ id: projects.id })
      .from(projects)
      .where(excludeId ? and(eq(projects.slug, slug), ne(projects.id, excludeId)) : eq(projects.slug, slug))
      .limit(1);
    if (rows.length > 0) throw new ContentError("That slug is already in use by another project.");
  }
}
