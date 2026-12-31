
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { resumeEntries } from "@/db/schema";
import type { ResumeEntry } from "@/content/types";
import type { ResumeEntryInput } from "@/lib/validation";
import { ContentError } from "./shared";
import { mapResumeEntry } from "./settings";

function toRow(input: ResumeEntryInput) {
  return {
    kind: input.kind,
    title: input.title.trim(),
    organization: input.organization.trim(),
    location: input.location.trim(),
    startDate: input.startDate.trim(),
    endDate: input.current ? "" : input.endDate.trim(),
    current: input.current,
    description: input.description.trim(),
    bullets: input.bullets.map((item) => item.trim()).filter(Boolean),
    sortOrder: input.sortOrder,
  };
}

export async function getResumeEntryById(id: string): Promise<ResumeEntry | null> {
  const rows = await getDb().select().from(resumeEntries).where(eq(resumeEntries.id, id)).limit(1);
  return rows[0] ? mapResumeEntry(rows[0]) : null;
}

export async function createResumeEntry(input: ResumeEntryInput): Promise<ResumeEntry> {
  const id = randomUUID();
  const now = Date.now();
  await getDb()
    .insert(resumeEntries)
    .values({ id, ...toRow(input), createdAt: now, updatedAt: now });
  const created = await getResumeEntryById(id);
  if (!created) throw new ContentError("Resume entry could not be created.");
  return created;
}

export async function updateResumeEntry(id: string, input: ResumeEntryInput): Promise<ResumeEntry> {
  const existing = await getResumeEntryById(id);
  if (!existing) throw new ContentError("Resume entry not found.");
  await getDb()
    .update(resumeEntries)
    .set({ ...toRow(input), updatedAt: Date.now() })
    .where(eq(resumeEntries.id, id));
  const updated = await getResumeEntryById(id);
  if (!updated) throw new ContentError("Resume entry could not be updated.");
  return updated;
}

export async function deleteResumeEntry(id: string): Promise<void> {
  await getDb().delete(resumeEntries).where(eq(resumeEntries.id, id));
}
