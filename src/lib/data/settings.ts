
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { media, resumeEntries, settings, type ResumeEntryRow } from "@/db/schema";
import { localContent } from "@/content/local";
import type {
  About,
  DisciplineGroup,
  MediaItem,
  Profile,
  ResumeContent,
  ResumeEntry,
  SceneLinks,
  StoredProfile,
} from "@/content/types";

export const SETTING_KEYS = {
  profile: "profile",
  about: "about",
  groups: "groups",
  contact: "contact",
  scene: "scene",
  resumePdf: "resumePdf",
} as const;

const { cv: defaultCv, ...defaultProfile } = localContent.profile;
void defaultCv;

export async function readSetting<T>(key: string): Promise<T | null> {
  const rows = await getDb().select().from(settings).where(eq(settings.key, key)).limit(1);
  return rows[0] ? (rows[0].value as T) : null;
}

export async function writeSetting(key: string, value: unknown): Promise<void> {
  const db = getDb();
  await db
    .insert(settings)
    .values({ key, value, updatedAt: Date.now() })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: Date.now() } });
}

export async function getStoredProfile(): Promise<StoredProfile> {
  const stored = await readSetting<Partial<StoredProfile>>(SETTING_KEYS.profile);
  return { ...defaultProfile, ...(stored ?? {}) };
}

export async function getAbout(): Promise<About> {
  const stored = await readSetting<Partial<About>>(SETTING_KEYS.about);
  return { ...localContent.about, ...(stored ?? {}) };
}

export async function getGroups(): Promise<readonly DisciplineGroup[]> {
  const stored = await readSetting<DisciplineGroup[]>(SETTING_KEYS.groups);
  return Array.isArray(stored) && stored.length > 0 ? stored : localContent.groups;
}

export async function getContactMessage(): Promise<string> {
  const stored = await readSetting<string>(SETTING_KEYS.contact);
  return typeof stored === "string" && stored.trim() ? stored : localContent.contact;
}

export async function getScene(): Promise<SceneLinks> {
  const stored = await readSetting<Partial<SceneLinks>>(SETTING_KEYS.scene);
  return { spotify: stored?.spotify ?? null, prints: stored?.prints ?? null };
}

export async function getResumePdfUrl(): Promise<string | null> {
  const stored = await readSetting<{ mediaId?: string }>(SETTING_KEYS.resumePdf);
  if (!stored?.mediaId) return null;
  const rows = await getDb().select({ url: media.url }).from(media).where(eq(media.id, stored.mediaId)).limit(1);
  return rows[0]?.url ?? null;
}

export async function setResumePdf(mediaId: string | null): Promise<void> {
  if (!mediaId) {
    await getDb().delete(settings).where(eq(settings.key, SETTING_KEYS.resumePdf));
    return;
  }
  await writeSetting(SETTING_KEYS.resumePdf, { mediaId });
}

/** Builds the public profile, deriving the CV URL and placeholder flags from current settings. */
export async function getPublicProfile(): Promise<Profile> {
  const profile = await getStoredProfile();
  const pdfUrl = await getResumePdfUrl();
  return {
    ...profile,
    cv: pdfUrl ?? localContent.profile.cv,
    emailIsPlaceholder: profile.email.trim().toLowerCase() === "hello@example.com",
    whatsappIsPlaceholder: profile.whatsapp.replace(/\D/g, "") === "254700000000",
  };
}

export function mapResumeEntry(row: ResumeEntryRow): ResumeEntry {
  return {
    id: row.id,
    kind: row.kind,
    title: row.title,
    organization: row.organization,
    location: row.location,
    startDate: row.startDate,
    endDate: row.endDate,
    current: row.current,
    description: row.description,
    bullets: row.bullets ?? [],
    sortOrder: row.sortOrder,
  };
}

export async function listResumeEntries(): Promise<ResumeEntry[]> {
  const rows = await getDb()
    .select()
    .from(resumeEntries)
    .orderBy(asc(resumeEntries.kind), asc(resumeEntries.sortOrder), asc(resumeEntries.createdAt));
  return rows.map(mapResumeEntry);
}

export async function getResumeContent(): Promise<ResumeContent> {
  const [profile, entries, pdfUrl] = await Promise.all([getPublicProfile(), listResumeEntries(), getResumePdfUrl()]);
  return { profile, entries, pdfUrl };
}

export function mediaRowToItem(row: typeof media.$inferSelect): MediaItem {
  return {
    id: row.id,
    key: row.key,
    url: row.url,
    originalName: row.originalName,
    mime: row.mime,
    kind: row.kind,
    size: row.size,
    width: row.width,
    height: row.height,
    alt: row.alt,
    createdAt: new Date(row.createdAt).toISOString(),
  };
}
