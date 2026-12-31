import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { closeDb } from "@/db";
import {
  createArticle,
  deleteArticle,
  getArticleById,
  getPublishedArticleBySlug,
  listArticlesAdmin,
  listPublishedArticles,
  resolveArticleRedirect,
  updateArticle,
} from "@/lib/data/articles";
import {
  createProject,
  getProjectById,
  getPublishedProjectBySlug,
  listProjectsAdmin,
  listPublishedProjects,
  resolveProjectRedirect,
  updateProject,
} from "@/lib/data/projects";
import { ContentError } from "@/lib/data/shared";
import { resetDb, sampleArticle, sampleProject } from "./helpers";

beforeEach(async () => {
  await resetDb();
});

afterAll(() => {
  closeDb();
});

describe("articles", () => {
  it("creates a draft that is invisible publicly, then publishes it", async () => {
    const draft = await createArticle({ ...sampleArticle, status: "draft", slug: "draft-post" });
    expect(draft.status).toBe("draft");
    expect(await listArticlesAdmin()).toHaveLength(1);
    expect(await listPublishedArticles()).toHaveLength(0);
    expect(await getPublishedArticleBySlug("draft-post")).toBeNull();

    const published = await updateArticle(draft.id, { ...sampleArticle, slug: "draft-post", status: "published" });
    expect(published.status).toBe("published");
    expect(published.publishedAt).not.toBeNull();
    expect(await listPublishedArticles()).toHaveLength(1);
    expect((await getPublishedArticleBySlug("draft-post"))?.title).toBe("A test article");
    expect(published.readingMinutes).toBeGreaterThanOrEqual(1);
  });

  it("hides a scheduled article until its publish time and validates the date", async () => {
    const future = new Date(Date.now() + 86_400_000).toISOString();
    await createArticle({ ...sampleArticle, slug: "future-post", status: "scheduled", publishedAt: future });
    expect(await listPublishedArticles()).toHaveLength(0);

    await expect(
      createArticle({ ...sampleArticle, slug: "no-date", status: "scheduled", publishedAt: null }),
    ).rejects.toBeInstanceOf(ContentError);

    const past = new Date(Date.now() - 86_400_000).toISOString();
    const live = await createArticle({ ...sampleArticle, slug: "past-scheduled", status: "scheduled", publishedAt: past });
    expect(await getPublishedArticleBySlug("past-scheduled")).not.toBeNull();
    expect(live.status).toBe("scheduled");
  });

  it("keeps slugs unique and normalizes uppercase input", async () => {
    const first = await createArticle({ ...sampleArticle, slug: "My-First-Post" });
    expect(first.slug).toBe("my-first-post");
    await expect(createArticle({ ...sampleArticle, slug: "my-first-post" })).rejects.toThrow(/already in use/i);
    await expect(createArticle({ ...sampleArticle, title: "Bad slug", slug: "Bad Slug!" })).rejects.toBeInstanceOf(
      ContentError,
    );
  });

  it("records a redirect when a published slug changes and flattens redirect chains", async () => {
    const article = await createArticle({ ...sampleArticle, slug: "old-slug" });
    await updateArticle(article.id, { ...sampleArticle, slug: "middle-slug" });
    expect(await resolveArticleRedirect("old-slug")).toBe("middle-slug");

    await updateArticle(article.id, { ...sampleArticle, slug: "final-slug" });
    expect(await resolveArticleRedirect("old-slug")).toBe("final-slug");
    expect(await resolveArticleRedirect("middle-slug")).toBe("final-slug");
    expect(await resolveArticleRedirect("never-existed")).toBeNull();

    // Reusing a retired slug makes it live again and removes the stale redirect.
    await updateArticle(article.id, { ...sampleArticle, slug: "old-slug" });
    expect(await resolveArticleRedirect("old-slug")).toBeNull();
  });


  it("enforces reviewer sign-off before publishing or scheduling", async () => {
    const { reviewerId: _reviewerId, approvedAt: _approvedAt, ...unsigned } = sampleArticle;
    void _reviewerId;
    void _approvedAt;
    await expect(createArticle({ ...unsigned, slug: "unsigned-publish", status: "published" })).rejects.toThrow();
    const draft = await createArticle({ ...unsigned, slug: "unsigned-draft", status: "draft" });
    expect(draft.status).toBe("draft");
    expect(draft.workflowState).toBe("draft");
  });

  it("hides embargoed, expired and archived articles from public reads", async () => {
    const future = new Date(Date.now() + 86_400_000).toISOString();
    const past = new Date(Date.now() - 86_400_000).toISOString();

    await createArticle({ ...sampleArticle, slug: "embargoed", status: "published", embargoUntil: future });
    await createArticle({ ...sampleArticle, slug: "expired", status: "published", expiresAt: past });
    await createArticle({ ...sampleArticle, slug: "archived", status: "published", workflowState: "archived" });

    expect(await getPublishedArticleBySlug("embargoed")).toBeNull();
    expect(await getPublishedArticleBySlug("expired")).toBeNull();
    expect(await getPublishedArticleBySlug("archived")).toBeNull();
    expect(await listPublishedArticles()).toHaveLength(0);
  });

  it("derives workflow state from status and maps review states to drafts", async () => {
    const inReview = await createArticle({
      ...sampleArticle,
      slug: "legal-review",
      status: "draft",
      workflowState: "legal_review",
    });
    expect(inReview.workflowState).toBe("legal_review");
    expect(inReview.status).toBe("draft");
    expect(await getPublishedArticleBySlug("legal-review")).toBeNull();

    const published = await createArticle({
      ...sampleArticle,
      slug: "derived-published",
      status: "published",
      canonicalUrl: null,
    });
    expect(published.workflowState).toBe("published");
    expect(published.canonicalUrl).toBe("/writing/derived-published");
    expect(published.locale).toBe("en-US");
  });

  it("deletes an article", async () => {
    const article = await createArticle({ ...sampleArticle, slug: "to-delete" });
    await deleteArticle(article.id);
    expect(await getArticleById(article.id)).toBeNull();
    expect(await listArticlesAdmin()).toHaveLength(0);
  });
});

describe("projects", () => {
  it("orders public projects by sortOrder and hides drafts", async () => {
    const second = await createProject({ ...sampleProject, slug: "second", title: "Second", sortOrder: 2 });
    await createProject({ ...sampleProject, slug: "first", title: "First", sortOrder: 1 });
    await createProject({ ...sampleProject, slug: "hidden", title: "Hidden", status: "draft", sortOrder: 0 });

    const live = await listPublishedProjects();
    expect(live.map((project) => project.slug)).toEqual(["first", "second"]);
    expect(await getPublishedProjectBySlug("hidden")).toBeNull();
    expect(await listProjectsAdmin()).toHaveLength(3);

    const updated = await updateProject(second.id, { ...sampleProject, slug: "second", sortOrder: 0, title: "Second" });
    expect(updated.sortOrder).toBe(0);
    expect((await listPublishedProjects()).map((project) => project.slug)).toEqual(["second", "first"]);
  });

  it("tracks project slug redirects and rejects duplicates", async () => {
    const project = await createProject({ ...sampleProject, slug: "case-one" });
    await expect(createProject({ ...sampleProject, slug: "case-one" })).rejects.toThrow(/already in use/i);
    await updateProject(project.id, { ...sampleProject, slug: "case-two" });
    expect(await resolveProjectRedirect("case-one")).toBe("case-two");
    expect((await getProjectById(project.id))?.slug).toBe("case-two");
  });
});
