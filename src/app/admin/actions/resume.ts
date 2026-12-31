"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createResumeEntry, deleteResumeEntry, updateResumeEntry } from "@/lib/data/resume";
import { setResumePdf } from "@/lib/data/settings";
import { MAX_PDF_BYTES, setActiveResumeFromUpload } from "@/lib/data/media";
import { ContentError } from "@/lib/data/shared";
import { formBool, formInt, formString, splitLines, zodFieldErrors, type ActionState } from "@/lib/forms";
import { resumeEntrySchema } from "@/lib/validation";

/** Creates or updates a resume entry. A hidden `id` field switches the action to update mode. */
export async function saveResumeEntryAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireUser();

  const parsed = resumeEntrySchema.safeParse({
    kind: formString(formData, "kind"),
    title: formString(formData, "title"),
    organization: formString(formData, "organization"),
    location: formString(formData, "location"),
    startDate: formString(formData, "startDate"),
    endDate: formString(formData, "endDate"),
    current: formBool(formData, "current"),
    description: formString(formData, "description"),
    bullets: splitLines(formString(formData, "bullets")),
    sortOrder: formInt(formData, "sortOrder", 0),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  const id = formString(formData, "id").trim();
  try {
    if (id) {
      await updateResumeEntry(id, parsed.data);
    } else {
      await createResumeEntry(parsed.data);
    }
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    console.error("Resume entry save failed", error);
    return { error: "The resume entry could not be saved." };
  }

  updateTag("content");
  redirect("/admin/resume?saved=1");
}

export async function deleteResumeEntryAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = formString(formData, "id").trim();
  if (!id) redirect("/admin/resume");

  try {
    await deleteResumeEntry(id);
  } catch (error) {
    console.error("Resume entry delete failed", error);
    redirect("/admin/resume?error=The%20entry%20could%20not%20be%20deleted.");
  }

  updateTag("content");
  redirect("/admin/resume?deleted=1");
}

/** Uploads a new PDF, adds it to the media library and makes it the active resume download. */
export async function uploadResumePdfAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireUser();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose a PDF file to upload." };
  }
  const mime = file.type.toLowerCase().split(";")[0]!.trim();
  if (mime !== "application/pdf") {
    return { error: "The resume must be a PDF file." };
  }
  if (file.size > MAX_PDF_BYTES) {
    return { error: "PDFs must be 12 MB or smaller." };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await setActiveResumeFromUpload({
      buffer,
      originalName: file.name || "resume.pdf",
      mime,
      alt: formString(formData, "alt").trim() || "Resume PDF",
    });
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    console.error("Resume PDF upload failed", error);
    return { error: "The resume PDF could not be uploaded. Try again." };
  }

  updateTag("content");
  revalidatePath("/admin/resume");
  redirect("/admin/resume?saved=pdf");
}

/** Removes the active upload so the site falls back to the bundled CV file. */
export async function clearResumePdfAction(): Promise<void> {
  await requireUser();
  try {
    await setResumePdf(null);
  } catch (error) {
    console.error("Resume PDF reset failed", error);
    redirect("/admin/resume?error=The%20resume%20PDF%20could%20not%20be%20reset.");
  }
  updateTag("content");
  revalidatePath("/admin/resume");
  redirect("/admin/resume?saved=pdf-cleared");
}
