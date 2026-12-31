import type { Metadata } from "next";
import type { ReactElement } from "react";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import type { Message } from "@/content/types";
import { requireUser } from "@/lib/auth";
import { listMessages } from "@/lib/data/messages";
import { deleteMessageAction, setMessageReadAction } from "@/app/admin/actions/messages";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  AdminHeader,
  EmptyState,
  adminButtonDanger,
  adminButtonGhost,
  adminCard,
} from "@/components/admin/ui";

export const metadata: Metadata = { title: "Messages" };

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function MessageCard({ message }: { message: Message }): ReactElement {
  const subject = message.subject || "(No subject)";
  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject || "your message"}`)}`;

  return (
    <article
      className={`${adminCard} border-l-4 ${message.read ? "border-l-line" : "border-l-ember"}`}
      aria-label={`Message from ${message.name}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {!message.read ? (
              <span className="label rounded-full bg-ember px-2 py-0.5 text-[0.6rem] text-paper">New</span>
            ) : null}
            <h2 className="display text-2xl break-words">{subject}</h2>
          </div>
          <p className="mt-2 text-sm text-muted">
            <span className="font-medium text-ink">{message.name}</span>
            <span aria-hidden> · </span>
            <a
              href={`mailto:${message.email}`}
              className="break-all text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember"
            >
              {message.email}
            </a>
            {message.phone ? (
              <>
                <span aria-hidden> · </span>
                <a href={`tel:${message.phone.replace(/[^\d+]/g, "")}`} className="text-ink">
                  {message.phone}
                </a>
              </>
            ) : null}
          </p>
        </div>
        <time dateTime={message.createdAt} className="label shrink-0 pt-1 text-muted">
          {formatDate(message.createdAt)}
        </time>
      </div>

      <p className="mt-5 rounded-xl border border-line bg-paper px-4 py-4 text-sm leading-relaxed break-words whitespace-pre-wrap text-ink">
        {message.message}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <form action={setMessageReadAction}>
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="read" value={message.read ? "0" : "1"} />
          <SubmitButton className={`${adminButtonGhost} min-h-9 px-3.5 py-1.5 text-xs`} pendingLabel="Updating…">
            {message.read ? <Mail size={13} aria-hidden /> : <MailOpen size={13} aria-hidden />}
            {message.read ? "Mark as unread" : "Mark as read"}
          </SubmitButton>
        </form>
        <form action={deleteMessageAction}>
          <input type="hidden" name="id" value={message.id} />
          <SubmitButton
            className={`${adminButtonDanger} min-h-9 px-3.5 py-1.5 text-xs`}
            confirm={`Delete the message from ${message.name}? This cannot be undone.`}
            pendingLabel="Deleting…"
          >
            <Trash2 size={13} aria-hidden /> Delete
          </SubmitButton>
        </form>
        <a
          href={replyHref}
          className="ml-auto inline-flex min-h-9 items-center text-sm font-medium text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember"
        >
          Reply by email
        </a>
      </div>
    </article>
  );
}

export default async function AdminMessagesPage(): Promise<ReactElement> {
  await requireUser();
  const messages = await listMessages();
  const unread = messages.filter((message) => !message.read).length;

  return (
    <>
      <AdminHeader
        eyebrow="Inbox"
        title="Messages"
        description="Notes sent through the public contact form. Mark them as read to keep the unread count tidy."
        actions={
          <span className="label rounded-full border border-line bg-card px-3.5 py-2 text-muted">
            {unread} unread · {messages.length} total
          </span>
        }
      />

      {messages.length === 0 ? (
        <EmptyState
          title="No messages yet."
          description="When someone sends a note through the contact form, it lands here with their name, email and the full message."
          action={
            <a href="/contact" target="_blank" rel="noreferrer" className={adminButtonGhost}>
              Open the contact page
            </a>
          }
        />
      ) : (
        <div className="space-y-5">
          {messages.map((message) => (
            <MessageCard key={message.id} message={message} />
          ))}
        </div>
      )}
    </>
  );
}
