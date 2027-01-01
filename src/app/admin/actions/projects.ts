"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import type { Project } from "@/content/types";
import { requireUser } from "@/lib/auth";
import { createProject, deleteProject, updateProject } from "@/lib/data/projects";
import { ContentError } from "@/lib/data/shared";
import { formBool, formString, splitLines, splitList, zodFieldErrors, type ActionState } from "@/lib/forms";
import { projectInputSchema, slugify } from "@/lib/validation";

const MAX_PAIRS = 6;
const MAX_EXTRA_PAIRS = 8;

function normalizePublishedAt(value: string): { value: string | null; valid: boolean } {
  const trimmed = value.trim();
  if (!trimmed) return { value: null, valid: true };
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return { value: null, valid: false };
  return { value: date.toISOString(), valid: true };
}

/** Parses "Label: value" lines, skipping blank or malformed lines. */
function parsePairs(value: string): { label: string; value: string }[] {
  const pairs: { label: string; value: string }[] = [];
  for (const line of splitLines(value)) {
    const separator = line.indexOf(":");
    if (separator <= 0) continue;
    const label = line.slice(0, separator).trim();
    const itemValue = line.slice(separator + 1).trim();
    if (!label || !itemValue) continue;
    pairs.push({ label, value: itemValue });
  }
  return pairs;
}

export async function saveProjectAction(prevState: ActionState, formData: FormData): Promise<ActionState> {
  void prevState;
  await requireUser();

  const id = formString(formData, "id").trim();
  const title = formString(formData, "title");
  const rawSlug = formString(formData, "slug").trim();
  const published = normalizePublishedAt(formString(formData, "publishedAt"));

  if (!published.valid) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: { publishedAt: "Enter a valid publish date." },
    };
  }

  const sortRaw = formString(formData, "sortOrder").trim();
  const sortOrder = sortRaw === "" ? 0 : Number(sortRaw);
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: { sortOrder: "Enter a whole number from 0 to 9999." },
    };
  }

  const facts = parsePairs(formString(formData, "facts"));
  const outline = parsePairs(formString(formData, "outline"));
  const systemPath = parsePairs(formString(formData, "systemPath"));
  const engineeringNotes = parsePairs(formString(formData, "engineeringNotes"));
  if (
    facts.length > MAX_PAIRS ||
    outline.length > MAX_PAIRS ||
    systemPath.length > MAX_EXTRA_PAIRS ||
    engineeringNotes.length > MAX_EXTRA_PAIRS
  ) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: {
        ...(facts.length > MAX_PAIRS ? { facts: `Use ${MAX_PAIRS} entries or fewer.` } : {}),
        ...(outline.length > MAX_PAIRS ? { outline: `Use ${MAX_PAIRS} entries or fewer.` } : {}),
        ...(systemPath.length > MAX_EXTRA_PAIRS
          ? { systemPath: `Use ${MAX_EXTRA_PAIRS} steps or fewer.` }
          : {}),
        ...(engineeringNotes.length > MAX_EXTRA_PAIRS
          ? { engineeringNotes: `Use ${MAX_EXTRA_PAIRS} notes or fewer.` }
          : {}),
      },
    };
  }

  const parsed = projectInputSchema.safeParse({
    title,
    slug: rawSlug || slugify(title),
    category: formString(formData, "category"),
    group: formString(formData, "group"),
    summary: formString(formData, "summary"),
    body: formString(formData, "body"),
    tags: splitList(formString(formData, "tags")),
    art: formString(formData, "art"),
    coverUrl: formString(formData, "coverUrl"),
    coverAlt: formString(formData, "coverAlt"),
    status: formString(formData, "status"),
    featured: formBool(formData, "featured"),
    sortOrder,
    role: formString(formData, "role"),
    timeline: formString(formData, "timeline"),
    team: formString(formData, "team"),
    liveUrl: formString(formData, "liveUrl"),
    repoUrl: formString(formData, "repoUrl"),
    facts,
    outline,
    systemPath,
    engineeringNotes,
    isPlaceholder: formBool(formData, "isPlaceholder"),
    publishedAt: published.value,
    seoTitle: formString(formData, "seoTitle"),
    seoDescription: formString(formData, "seoDescription"),
  });

  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }

  let saved: Project;
  try {
    saved = id ? await updateProject(id, parsed.data) : await createProject(parsed.data);
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    if (error instanceof ZodError) {
      return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(error) };
    }
    if (error instanceof Error && /not found/i.test(error.message)) return { error: error.message };
    throw error;
  }

  updateTag("content");
  redirect(`/admin/work/${saved.id}?saved=1`);
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = formString(formData, "id").trim();
  if (!id) redirect("/admin/work");
  await deleteProject(id);
  updateTag("content");
  redirect("/admin/work?deleted=1");
}
