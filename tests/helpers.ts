import { getDb } from "@/db";
import {
  articles,
  authAttempts,
  media,
  messages,
  projects,
  resumeEntries,
  sessions,
  settings,
  slugRedirects,
  users,
} from "@/db/schema";

/** Empties every table while preserving the migrated schema. */
export async function resetDb(): Promise<void> {
  const db = getDb();
  await db.delete(sessions);
  await db.delete(authAttempts);
  await db.delete(slugRedirects);
  await db.delete(articles);
  await db.delete(projects);
  await db.delete(resumeEntries);
  await db.delete(media);
  await db.delete(messages);
  await db.delete(settings);
  await db.delete(users);
}

export const sampleArticle = {
  title: "A test article",
  slug: "a-test-article",
  topic: "Engineering",
  group: "digital" as const,
  status: "published" as const,
  excerpt: "A short excerpt for the test article that is long enough.",
  body: "## Heading\n\nThis is the body of the article with enough words to pass validation and be rendered correctly.",
  coverUrl: null,
  coverAlt: "",
  tags: ["Testing", "Next.js"],
  featured: true,
  publishedAt: "2026-01-10T10:00:00.000Z",
  seoTitle: null,
  seoDescription: null,
  canonicalUrl: "/writing/a-test-article",
  locale: "en-US",
  authorId: "owner",
  reviewerId: "owner",
  approvedAt: "2026-01-10T10:00:00.000Z",
};

export const sampleProject = {
  title: "A test project",
  slug: "a-test-project",
  category: "Software Engineering",
  group: "digital" as const,
  summary: "A summary long enough to pass validation for a case study.",
  body: "## Overview\n\nThis is the case study body with enough content to pass validation and render nicely.",
  tags: ["TypeScript", "APIs"],
  art: "dashboard" as const,
  coverUrl: null,
  coverAlt: "",
  status: "published" as const,
  featured: true,
  sortOrder: 1,
  role: "Lead engineer",
  timeline: "6 weeks",
  team: "Two engineers",
  liveUrl: null,
  repoUrl: null,
  facts: [{ label: "Stack", value: "TypeScript" }],
  outline: [{ label: "The problem", value: "Something was hard." }],
  systemPath: [{ label: "Request", value: "A request arrives." }],
  engineeringNotes: [{ label: "Why this approach", value: "It kept the design simple." }],
  isPlaceholder: false,
  publishedAt: "2026-02-01T10:00:00.000Z",
  seoTitle: null,
  seoDescription: null,
};
