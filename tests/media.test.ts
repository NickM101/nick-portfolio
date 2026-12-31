import { afterAll, beforeEach, describe, expect, it } from "vitest";
import sharp from "sharp";
import { closeDb } from "@/db";
import {
  deleteMedia,
  getMediaById,
  listMedia,
  saveUpload,
  setActiveResumeFromUpload,
  updateMediaAlt,
} from "@/lib/data/media";
import { getResumePdfUrl, setResumePdf } from "@/lib/data/settings";
import { ContentError } from "@/lib/data/shared";
import { getStorage } from "@/lib/storage";
import { resetDb } from "./helpers";

async function png(): Promise<Buffer> {
  return sharp({ create: { width: 24, height: 16, channels: 4, background: { r: 184, g: 67, b: 27, alpha: 1 } } })
    .png()
    .toBuffer();
}

const pdf = Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n", "ascii");

beforeEach(async () => {
  await resetDb();
});

afterAll(() => {
  closeDb();
});

describe("media uploads", () => {
  it("accepts a real PNG and records its dimensions", async () => {
    const item = await saveUpload({ buffer: await png(), originalName: "cover.png", mime: "image/png", alt: "Cover" });
    expect(item.kind).toBe("image");
    expect(item.width).toBe(24);
    expect(item.height).toBe(16);
    expect(item.url).toBe(`/media/${item.key}`);
    expect(await getStorage().exists(item.key)).toBe(true);
    expect((await listMedia("image")).map((entry) => entry.id)).toContain(item.id);
  });

  it("rejects files whose contents do not match the claimed type", async () => {
    await expect(
      saveUpload({ buffer: Buffer.from("not an image"), originalName: "evil.png", mime: "image/png" }),
    ).rejects.toBeInstanceOf(ContentError);
    await expect(
      saveUpload({ buffer: pdf, originalName: "fake.png", mime: "image/png" }),
    ).rejects.toBeInstanceOf(ContentError);
  });

  it("rejects unsupported types and fake PDFs", async () => {
    await expect(
      saveUpload({ buffer: Buffer.from("<svg></svg>"), originalName: "x.svg", mime: "image/svg+xml" }),
    ).rejects.toThrow(/Unsupported file type/);
    await expect(
      saveUpload({ buffer: Buffer.from("hello"), originalName: "x.pdf", mime: "application/pdf" }),
    ).rejects.toThrow(/not a valid PDF/);
  });

  it("requires alt text for image uploads", async () => {
    await expect(
      saveUpload({ buffer: await png(), originalName: "no-alt.png", mime: "image/png" }),
    ).rejects.toThrow(/alt text/i);
  });

  it("updates alt text and deletes the stored file", async () => {
    const item = await saveUpload({ buffer: await png(), originalName: "a.png", mime: "image/png", alt: "Temporary alt" });
    const updated = await updateMediaAlt(item.id, "A descriptive alt");
    expect(updated.alt).toBe("A descriptive alt");
    await deleteMedia(item.id);
    expect(await getMediaById(item.id)).toBeNull();
    expect(await getStorage().exists(item.key)).toBe(false);
  });
});

describe("resume PDF", () => {
  it("sets the uploaded PDF as the active resume and clears it when deleted", async () => {
    const item = await setActiveResumeFromUpload({
      buffer: pdf,
      originalName: "cv.pdf",
      mime: "application/pdf",
    });
    expect(item.kind).toBe("pdf");
    expect(await getResumePdfUrl()).toBe(item.url);

    await deleteMedia(item.id);
    expect(await getResumePdfUrl()).toBeNull();
  });

  it("refuses non-PDF uploads for the resume and clears manually", async () => {
    await expect(
      setActiveResumeFromUpload({ buffer: await png(), originalName: "cv.png", mime: "image/png" }),
    ).rejects.toThrow(/must be a PDF/);

    const item = await setActiveResumeFromUpload({ buffer: pdf, originalName: "cv.pdf", mime: "application/pdf" });
    await setResumePdf(null);
    expect(await getResumePdfUrl()).toBeNull();
    expect(await getMediaById(item.id)).not.toBeNull();
  });
});
