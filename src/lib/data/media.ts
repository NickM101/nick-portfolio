
import { randomUUID } from "node:crypto";
import { asc, desc, eq } from "drizzle-orm";
import sharp from "sharp";
import { getDb } from "@/db";
import { media } from "@/db/schema";
import type { MediaItem } from "@/content/types";
import { getStorage, mediaUrl, SAFE_SEGMENT } from "@/lib/storage";
import { ContentError } from "./shared";
import { mediaRowToItem, readSetting, SETTING_KEYS, setResumePdf } from "./settings";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_PDF_BYTES = 12 * 1024 * 1024;

const IMAGE_TYPES: Record<string, { ext: string; match: (b: Buffer) => boolean }> = {
  "image/jpeg": {
    ext: "jpg",
    match: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  "image/png": {
    ext: "png",
    match: (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  "image/webp": {
    ext: "webp",
    match: (b) => b.length > 12 && b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP",
  },
  "image/gif": {
    ext: "gif",
    match: (b) => b.length > 6 && ["GIF87a", "GIF89a"].includes(b.subarray(0, 6).toString("ascii")),
  },
  "image/avif": {
    ext: "avif",
    match: (b) => b.length > 12 && b.subarray(4, 8).toString("ascii") === "ftyp" && b.subarray(8, 12).toString("ascii").includes("avif"),
  },
};

const PDF = { ext: "pdf", match: (b: Buffer) => b.length > 5 && b.subarray(0, 5).toString("ascii") === "%PDF-" };

export interface UploadInput {
  buffer: Buffer;
  originalName: string;
  mime: string;
  alt?: string;
}

function cleanName(name: string): string {
  const base = name.split(/[\\/]/).pop() || "file";
  return base.replace(/[^\w.\- ()]/g, "_").slice(0, 180);
}

/** Validates file type by MIME *and* magic bytes, stores it, and records it in the media table. */
export async function saveUpload(input: UploadInput): Promise<MediaItem> {
  const mime = input.mime.toLowerCase().split(";")[0].trim();
  const isPdf = mime === "application/pdf";
  const imageType = IMAGE_TYPES[mime];

  if (!isPdf && !imageType) {
    throw new ContentError("Unsupported file type. Upload a JPEG, PNG, WebP, GIF, AVIF image or a PDF.");
  }
  if (isPdf) {
    if (input.buffer.length > MAX_PDF_BYTES) throw new ContentError("PDFs must be 12 MB or smaller.");
    if (!PDF.match(input.buffer)) throw new ContentError("That file is not a valid PDF.");
  } else {
    if (input.buffer.length > MAX_IMAGE_BYTES) throw new ContentError("Images must be 8 MB or smaller.");
    if (!imageType!.match(input.buffer)) throw new ContentError("The file contents do not match its image type.");
  }

  let width: number | null = null;
  let height: number | null = null;
  if (!isPdf) {
    try {
      const metadata = await sharp(input.buffer, { limitInputPixels: 40_000_000 }).metadata();
      if (!metadata.width || !metadata.height) throw new Error("missing dimensions");
      width = metadata.width;
      height = metadata.height;
    } catch {
      throw new ContentError("The image could not be read. It may be corrupt or too large.");
    }
  }

  const alt = (input.alt ?? "").trim().slice(0, 300);
  if (!isPdf && !alt) {
    throw new ContentError("Add alt text for the image before uploading.");
  }

  const ext = isPdf ? PDF.ext : imageType!.ext;
  const key = `${randomUUID()}.${ext}`;
  await getStorage().put(key, input.buffer);

  const db = getDb();
  const id = randomUUID();
  await db.insert(media).values({
    id,
    key,
    url: mediaUrl(key),
    originalName: cleanName(input.originalName || `upload.${ext}`),
    mime,
    kind: isPdf ? "pdf" : "image",
    size: input.buffer.length,
    width,
    height,
    alt,
    createdAt: Date.now(),
  });
  const created = await getMediaById(id);
  if (!created) throw new Error("Upload could not be saved.");
  return created;
}

export async function listMedia(kind?: "image" | "pdf"): Promise<MediaItem[]> {
  const query = getDb().select().from(media);
  const rows = kind
    ? await query.where(eq(media.kind, kind)).orderBy(desc(media.createdAt))
    : await query.orderBy(desc(media.createdAt));
  return rows.map(mediaRowToItem);
}

export async function getMediaById(id: string): Promise<MediaItem | null> {
  const rows = await getDb().select().from(media).where(eq(media.id, id)).limit(1);
  return rows[0] ? mediaRowToItem(rows[0]) : null;
}

export async function getMediaByKey(key: string): Promise<MediaItem | null> {
  if (!SAFE_SEGMENT.test(key)) return null;
  const rows = await getDb().select().from(media).where(eq(media.key, key)).limit(1);
  return rows[0] ? mediaRowToItem(rows[0]) : null;
}

export async function updateMediaAlt(id: string, alt: string): Promise<MediaItem> {
  const existing = await getMediaById(id);
  if (!existing) throw new ContentError("File not found.");
  await getDb().update(media).set({ alt: alt.trim().slice(0, 300) }).where(eq(media.id, id));
  const updated = await getMediaById(id);
  return updated ?? existing;
}

export async function deleteMedia(id: string): Promise<void> {
  const existing = await getMediaById(id);
  if (!existing) return;
  const resumePdf = await readSetting<{ mediaId?: string }>(SETTING_KEYS.resumePdf);
  if (resumePdf?.mediaId === id) await setResumePdf(null);
  await getDb().delete(media).where(eq(media.id, id));
  await getStorage().delete(existing.key);
}

/** Adds a resume PDF to the library and makes it the active download. */
export async function setActiveResumeFromUpload(input: UploadInput): Promise<MediaItem> {
  if (input.mime.toLowerCase().split(";")[0].trim() !== "application/pdf") {
    throw new ContentError("The resume must be a PDF file.");
  }
  const item = await saveUpload(input);
  await setResumePdf(item.id);
  return item;
}

const _unused = asc;
void _unused;
