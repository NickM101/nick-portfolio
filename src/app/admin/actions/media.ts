"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { deleteMedia, saveUpload, updateMediaAlt } from "@/lib/data/media";
import { ContentError } from "@/lib/data/shared";
import { formString, type ActionState } from "@/lib/forms";

function mediaRedirect(params: string): never {
  redirect(`/admin/media?${params}`);
}

/** Handles the upload form: stores the file in the media library and returns to the grid. */
export async function uploadMediaAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireUser();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image or PDF to upload." };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await saveUpload({
      buffer,
      originalName: file.name || "upload",
      mime: file.type,
      alt: formString(formData, "alt"),
    });
  } catch (error) {
    if (error instanceof ContentError) return { error: error.message };
    console.error("Media upload failed", error);
    return { error: "The upload could not be saved. Try again." };
  }

  updateTag("content");
  revalidatePath("/admin/media");
  mediaRedirect("saved=1");
}

export async function updateMediaAltAction(formData: FormData): Promise<void> {
  await requireUser();

  const id = formString(formData, "id").trim();
  if (!id) mediaRedirect("error=Missing%20file%20id.");

  try {
    await updateMediaAlt(id, formString(formData, "alt"));
  } catch (error) {
    if (error instanceof ContentError) mediaRedirect(`error=${encodeURIComponent(error.message)}`);
    console.error("Media alt update failed", error);
    mediaRedirect("error=The%20alt%20text%20could%20not%20be%20saved.");
  }

  updateTag("content");
  revalidatePath("/admin/media");
  mediaRedirect("updated=1");
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  await requireUser();

  const id = formString(formData, "id").trim();
  if (!id) mediaRedirect("error=Missing%20file%20id.");

  try {
    await deleteMedia(id);
  } catch (error) {
    console.error("Media delete failed", error);
    mediaRedirect("error=The%20file%20could%20not%20be%20deleted.");
  }

  updateTag("content");
  revalidatePath("/admin/media");
  mediaRedirect("deleted=1");
}
