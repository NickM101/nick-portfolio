"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireUser } from "@/lib/auth";
import { deleteMessage, setMessageRead } from "@/lib/data/messages";
import { formString } from "@/lib/forms";

function refreshInbox(): void {
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

/** Marks a message read (`read="1"`) or unread (`read="0"`). */
export async function setMessageReadAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = formString(formData, "id").trim();
  if (!id) return;
  const read = formString(formData, "read") === "1";

  try {
    await setMessageRead(id, read);
  } catch (error) {
    console.error("Message read state update failed", error);
    return;
  }
  refreshInbox();
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = formString(formData, "id").trim();
  if (!id) return;

  try {
    await deleteMessage(id);
  } catch (error) {
    console.error("Message delete failed", error);
    return;
  }
  updateTag("content");
  refreshInbox();
}
