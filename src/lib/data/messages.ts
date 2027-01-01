
import { randomUUID } from "node:crypto";
import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { messages, type MessageRow } from "@/db/schema";
import type { Message } from "@/content/types";
import type { ContactInput } from "@/lib/validation";

function mapMessage(row: MessageRow): Message {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    subject: row.subject,
    message: row.message,
    read: row.read,
    createdAt: new Date(row.createdAt).toISOString(),
  };
}

/** Stores a validated contact submission. */
export async function createMessage(
  input: Pick<ContactInput, "name" | "email" | "phone" | "subject" | "message">,
): Promise<Message> {
  const id = randomUUID();
  const createdAt = Date.now();
  await getDb().insert(messages).values({
    id,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    createdAt,
  });
  const rows = await getDb().select().from(messages).where(eq(messages.id, id)).limit(1);
  if (!rows[0]) throw new Error("Message could not be saved");
  return mapMessage(rows[0]);
}

export async function listMessages(): Promise<Message[]> {
  const rows = await getDb().select().from(messages).orderBy(desc(messages.createdAt));
  return rows.map(mapMessage);
}

export async function getMessageById(id: string): Promise<Message | null> {
  const rows = await getDb().select().from(messages).where(eq(messages.id, id)).limit(1);
  return rows[0] ? mapMessage(rows[0]) : null;
}

export async function setMessageRead(id: string, read: boolean): Promise<void> {
  await getDb().update(messages).set({ read }).where(eq(messages.id, id));
}

export async function deleteMessage(id: string): Promise<void> {
  await getDb().delete(messages).where(eq(messages.id, id));
}

export async function countUnreadMessages(): Promise<number> {
  const rows = await getDb()
    .select({ total: sql<number>`count(*)` })
    .from(messages)
    .where(eq(messages.read, false));
  return Number(rows[0]?.total ?? 0);
}

/** Only the total is exposed publicly (for the stats page), never message contents. */
export async function countMessages(): Promise<number> {
  const rows = await getDb().select({ total: sql<number>`count(*)` }).from(messages);
  return Number(rows[0]?.total ?? 0);
}
