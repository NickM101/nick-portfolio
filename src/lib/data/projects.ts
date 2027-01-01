
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, lte, ne, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { projects, slugRedirects, type ProjectRow } from "@/db/schema";
import type { Project } from "@/content/types";
import type { ProjectInput } from "@/lib/validation";
import { assertUniqueSlug, normalizeSlug, normalizeStatusDates, parseDateInput, toIso } from "./shared";

export function mapProject(row: ProjectRow): Project {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    group: row.group,
    summary: row.summary,
    body: row.body,
    tags: row.tags ?? [],
    art: row.art,
    coverUrl: row.coverUrl,
    coverAlt: row.coverAlt,
    status: row.status,
    featured: row.featured,
    sortOrder: row.sortOrder,
    role: row.role,
    timeline: row.timeline,
    team: row.team,
    liveUrl: row.liveUrl,
    repoUrl: row.repoUrl,
    isPlaceholder: row.isPlaceholder,
    facts: row.facts ?? [],
    outline: row.outline ?? [],
    systemPath: row.systemPath ?? [],
    engineeringNotes: row.engineeringNotes ?? [],
    publishedAt: toIso(row.publishedAt),
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt).toISOString(),
  };
}

export async function listProjectsAdmin(): Promise<Project[]> {
  const rows = await getDb()
    .select()
    .from(projects)
    .orderBy(asc(projects.sortOrder), desc(projects.updatedAt));
  return rows.map(mapProject);
}

export async function getProjectById(id: string): Promise<Project | null> {
  const rows = await getDb().select().from(projects).where(eq(projects.id, id)).limit(1);
  return rows[0] ? mapProject(rows[0]) : null;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const rows = await getDb().select().from(projects).where(eq(projects.slug, slug)).limit(1);
  return rows[0] ? mapProject(rows[0]) : null;
}

/** Published now, including scheduled projects whose publish time has arrived. */
function isLive(now: number) {
  return or(
    eq(projects.status, "published"),
    and(eq(projects.status, "scheduled"), lte(projects.publishedAt, now)),
  );
}

export async function listPublishedProjects(): Promise<Project[]> {
  const now = Date.now();
  const rows = await getDb()
    .select()
    .from(projects)
    .where(isLive(now))
    .orderBy(asc(projects.sortOrder), desc(projects.publishedAt));
  return rows.map(mapProject);
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | null> {
  const now = Date.now();
  const rows = await getDb()
    .select()
    .from(projects)
    .where(and(eq(projects.slug, slug), isLive(now)))
    .limit(1);
  return rows[0] ? mapProject(rows[0]) : null;
}

export async function resolveProjectRedirect(oldSlug: string): Promise<string | null> {
  const db = getDb();
  let current = oldSlug;
  for (let hops = 0; hops < 5; hops += 1) {
    const rows = await db
      .select({ newSlug: slugRedirects.newSlug })
      .from(slugRedirects)
      .where(and(eq(slugRedirects.kind, "project"), eq(slugRedirects.oldSlug, current)))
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
    .where(and(eq(slugRedirects.kind, "project"), eq(slugRedirects.newSlug, oldSlug), ne(slugRedirects.oldSlug, newSlug)));
  await db
    .insert(slugRedirects)
    .values({ kind: "project", oldSlug, newSlug })
    .onConflictDoUpdate({
      target: [slugRedirects.kind, slugRedirects.oldSlug],
      set: { newSlug, createdAt: Date.now() },
    });
  await db
    .delete(slugRedirects)
    .where(and(eq(slugRedirects.kind, "project"), eq(slugRedirects.oldSlug, newSlug)));
}

function toRowInput(input: ProjectInput) {
  const dates = normalizeStatusDates(input.status, parseDateInput(input.publishedAt));
  const cleanList = (items: { label: string; value: string }[]) =>
    items.filter((item) => item.label.trim() && item.value.trim()).map((item) => ({ label: item.label.trim(), value: item.value.trim() }));
  return {
    title: input.title.trim(),
    slug: normalizeSlug(input.slug),
    category: input.category.trim(),
    group: input.group,
    summary: input.summary.trim(),
    body: input.body.trim(),
    tags: input.tags,
    art: input.art,
    coverUrl: input.coverUrl,
    coverAlt: input.coverAlt.trim(),
    status: dates.status,
    featured: input.featured,
    sortOrder: input.sortOrder,
    role: input.role.trim(),
    timeline: input.timeline.trim(),
    team: input.team.trim(),
    liveUrl: input.liveUrl ?? null,
    repoUrl: input.repoUrl ?? null,
    facts: cleanList(input.facts),
    outline: cleanList(input.outline),
    systemPath: cleanList(input.systemPath),
    engineeringNotes: cleanList(input.engineeringNotes),
    isPlaceholder: input.isPlaceholder,
    publishedAt: dates.publishedAt,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
  };
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const db = getDb();
  const data = toRowInput(input);
  await assertUniqueSlug("projects", data.slug);
  const now = Date.now();
  const id = randomUUID();
  await db.insert(projects).values({ id, ...data, createdAt: now, updatedAt: now });
  await db.delete(slugRedirects).where(and(eq(slugRedirects.kind, "project"), eq(slugRedirects.oldSlug, data.slug)));
  const created = await getProjectById(id);
  if (!created) throw new Error("Project could not be created");
  return created;
}

export async function updateProject(id: string, input: ProjectInput): Promise<Project> {
  const db = getDb();
  const existing = await getProjectById(id);
  if (!existing) throw new Error("Project not found");
  const data = toRowInput(input);
  await assertUniqueSlug("projects", data.slug, id);
  await db
    .update(projects)
    .set({ ...data, updatedAt: Date.now() })
    .where(eq(projects.id, id));
  if (existing.slug !== data.slug) {
    await recordSlugChange(existing.slug, data.slug);
  }
  const updated = await getProjectById(id);
  if (!updated) throw new Error("Project could not be updated");
  return updated;
}

export async function deleteProject(id: string): Promise<void> {
  await getDb().delete(projects).where(eq(projects.id, id));
}

export async function countProjects(): Promise<{ total: number; published: number; drafts: number }> {
  const rows = await getDb()
    .select({ status: projects.status, total: sql<number>`count(*)` })
    .from(projects)
    .groupBy(projects.status);
  const counts = { total: 0, published: 0, drafts: 0 };
  for (const row of rows) {
    counts.total += Number(row.total);
    if (row.status === "published") counts.published += Number(row.total);
    else counts.drafts += Number(row.total);
  }
  return counts;
}
