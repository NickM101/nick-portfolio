"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import type { Article } from "@/content/types";
import { requireUser } from "@/lib/auth";
import { createArticle, deleteArticle, updateArticle } from "@/lib/data/articles";
import { ContentError } from "@/lib/data/shared";
import { formBool, formString, splitList, zodFieldErrors, type ActionState } from "@/lib/forms";
import { articleInputSchema, slugify } from "@/lib/validation";

function normalizeDate(value: string): { value: string | null; valid: boolean } {
  const trimmed = value.trim();
  if (!trimmed) return { value: null, valid: true };
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return { value: null, valid: false };
  return { value: date.toISOString(), valid: true };
}

export async function saveArticleAction(prevState: ActionState, formData: FormData): Promise<ActionState> {
  void prevState;
  await requireUser();

  const id = formString(formData, "id").trim();
  const title = formString(formData, "title");
  const rawSlug = formString(formData, "slug").trim();

  const dateFields = ["publishedAt", "embargoUntil", "expiresAt", "lastReviewedAt", "approvedAt"] as const;
  const dates: Record<(typeof dateFields)[number], string | null> = {
    publishedAt: null,
    embargoUntil: null,
    expiresAt: null,
    lastReviewedAt: null,
    approvedAt: null,
  };
  const dateErrors: Record<string, string> = {};
  for (const field of dateFields) {
    const parsed = normalizeDate(formString(formData, field));
    if (!parsed.valid) {
      const label = field.replace(/([A-Z])/g, " $1").toLowerCase();
      dateErrors[field] = `Enter a valid ${label} date.`;
    }
    dates[field] = parsed.value;
  }
  if (Object.keys(dateErrors).length > 0) {
    return { error: "Please fix the highlighted fields.", fieldErrors: dateErrors };
  }

  const parsed = articleInputSchema.safeParse({
    title,
    slug: rawSlug || slugify(title),
    topic: formString(formData, "topic"),
    group: formString(formData, "group"),
    status: formString(formData, "status") || "draft",
    workflowState: formString(formData, "workflowState") || undefined,
    excerpt: formString(formData, "excerpt"),
    body: formString(formData, "body"),
    coverUrl: formString(formData, "coverUrl"),
    coverAlt: formString(formData, "coverAlt"),
    heroCaption: formString(formData, "heroCaption"),
    heroCredit: formString(formData, "heroCredit"),
    transcriptUrl: formString(formData, "transcriptUrl"),
    tags: splitList(formString(formData, "tags")),
    featured: formBool(formData, "featured"),
    publishedAt: dates.publishedAt,
    embargoUntil: dates.embargoUntil,
    expiresAt: dates.expiresAt,
    lastReviewedAt: dates.lastReviewedAt,
    seoTitle: formString(formData, "seoTitle"),
    seoDescription: formString(formData, "seoDescription"),
    canonicalUrl: formString(formData, "canonicalUrl"),
    seoKeywords: splitList(formString(formData, "seoKeywords")),
    robotsIndex: formBool(formData, "robotsIndex"),
    robotsFollow: formBool(formData, "robotsFollow"),
    maxSnippet: formString(formData, "maxSnippet") || null,
    maxImagePreview: formString(formData, "maxImagePreview") || "large",
    ogTitle: formString(formData, "ogTitle"),
    ogDescription: formString(formData, "ogDescription"),
    ogImage: formString(formData, "ogImage"),
    twitterCard: formString(formData, "twitterCard") || "summary_large_image",
    schemaType: formString(formData, "schemaType") || "Article",
    alternativeHeadline: formString(formData, "alternativeHeadline"),
    aboutEntities: splitList(formString(formData, "aboutEntities")),
    mentionsEntities: splitList(formString(formData, "mentionsEntities")),
    publisherName: formString(formData, "publisherName"),
    publisherLogo: formString(formData, "publisherLogo"),
    contentType: formString(formData, "contentType") || "blog",
    locale: formString(formData, "locale") || "en-US",
    translationGroupId: formString(formData, "translationGroupId"),
    machineTranslated: formBool(formData, "machineTranslated"),
    disclosureType: formString(formData, "disclosureType") || "editorial",
    forwardLooking: formBool(formData, "forwardLooking"),
    jurisdictionRestrictions: splitList(formString(formData, "jurisdictionRestrictions")),
    authorId: formString(formData, "authorId") || "owner",
    reviewerId: formString(formData, "reviewerId"),
    approvedAt: dates.approvedAt,
    approvalNotes: formString(formData, "approvalNotes"),
    businessUnit: formString(formData, "businessUnit"),
    region: formString(formData, "region"),
  });

  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }

  let saved: Article;
  try {
    saved = id ? await updateArticle(id, parsed.data) : await createArticle(parsed.data);
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    if (error instanceof ZodError) {
      return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(error) };
    }
    if (error instanceof Error && /not found/i.test(error.message)) return { error: error.message };
    throw error;
  }

  updateTag("content");
  redirect(`/admin/writing/${saved.id}?saved=1`);
}

export async function deleteArticleAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = formString(formData, "id").trim();
  if (!id) redirect("/admin/writing");
  await deleteArticle(id);
  updateTag("content");
  redirect("/admin/writing?deleted=1");
}
