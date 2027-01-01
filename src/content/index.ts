import { cacheLife, cacheTag } from "next/cache";
import { localContent } from "./local";
import type { Article, Project, ResumeContent, SiteContent } from "./types";
import { getPublishedArticleBySlug, listPublishedArticles, resolveArticleRedirect } from "@/lib/data/articles";
import { getPublishedProjectBySlug, listPublishedProjects, resolveProjectRedirect } from "@/lib/data/projects";
import { getAbout, getContactMessage, getGroups, getPublicProfile, getResumeContent, getScene } from "@/lib/data/settings";
import { countMessages } from "@/lib/data/messages";
import { buildSiteStats, type SiteStats } from "@/lib/stats";

const CONTENT_TAG = "content";

/**
 * Public reads are cached under the "content" tag. Admin mutations call
 * updateTag("content"), so publishing or editing shows up immediately.
 */
export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("minutes");

  const [profile, about, groups, articles, projects, contact, scene] = await Promise.all([
    getPublicProfile(),
    getAbout(),
    getGroups(),
    listPublishedArticles(),
    listPublishedProjects(),
    getContactMessage(),
    getScene(),
  ]);

  return { profile, nav: localContent.nav, groups, projects, about, articles, contact, scene };
}

export interface ArticlePageData {
  article: Article | null;
  redirectTo: string | null;
}

export async function getArticlePage(slug: string): Promise<ArticlePageData> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("minutes");

  const article = await getPublishedArticleBySlug(slug);
  if (article) return { article, redirectTo: null };
  return { article: null, redirectTo: await resolveArticleRedirect(slug) };
}

export interface ProjectPageData {
  project: Project | null;
  redirectTo: string | null;
}

export async function getProjectPage(slug: string): Promise<ProjectPageData> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("minutes");

  const project = await getPublishedProjectBySlug(slug);
  if (project) return { project, redirectTo: null };
  return { project: null, redirectTo: await resolveProjectRedirect(slug) };
}

/** Aggregated numbers for `/stats`, derived from published content and cached with it. */
export async function getSiteStats(): Promise<SiteStats> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("minutes");

  const [content, messages] = await Promise.all([getSiteContent(), countMessages()]);
  return buildSiteStats(content, messages);
}

export async function getResumeContentPublic(): Promise<ResumeContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("minutes");
  return getResumeContent();
}

export const CONTENT_CACHE_TAG = CONTENT_TAG;

export type * from "./types";
