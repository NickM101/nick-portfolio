import type { Metadata } from "next";
import type { ReactElement } from "react";
import { FileText, Trash2 } from "lucide-react";
import type { MediaItem } from "@/content/types";
import { requireUser } from "@/lib/auth";
import { listMedia } from "@/lib/data/media";
import { deleteMediaAction, updateMediaAltAction } from "@/app/admin/actions/media";
import { MediaUploadForm } from "@/components/admin/media-upload-form";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  AdminHeader,
  EmptyState,
  FormMessage,
  adminButtonDanger,
  adminButtonGhost,
  adminCard,
  adminInput,
  adminLabel,
} from "@/components/admin/ui";

export const metadata: Metadata = { title: "Media" };

interface MediaPageProps {
  searchParams: Promise<{ saved?: string; updated?: string; deleted?: string; error?: string }>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function MediaCard({ item }: { item: MediaItem }): ReactElement {
  const dimensions =
    item.kind === "image" && item.width && item.height ? `${item.width} × ${item.height} px` : "PDF document";

  return (
    <article className={`${adminCard} flex flex-col gap-4 p-4 sm:p-4`}>
      <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl border border-line bg-paper-deep">
        {item.kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.url} alt={item.alt} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-2 px-4 text-center text-ember transition hover:text-ink"
          >
            <FileText size={34} aria-hidden />
            <span className="text-sm font-medium underline decoration-ember/30 underline-offset-2">Open PDF</span>
          </a>
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate font-medium" title={item.originalName}>
          {item.originalName}
        </p>
        <p className="mt-1 text-xs text-muted">
          {dimensions} · {formatBytes(item.size)} · {formatDate(item.createdAt)}
        </p>
        {item.alt ? <p className="mt-2 line-clamp-2 text-xs text-muted">Alt: {item.alt}</p> : null}
      </div>

      <div>
        <p className="label mb-1.5 text-muted">Public URL</p>
        <code className="block rounded-lg border border-line bg-paper px-3 py-2 font-mono text-xs break-all text-ink">
          {item.url}
        </code>
      </div>

      <form action={updateMediaAltAction} className="space-y-2">
        <input type="hidden" name="id" value={item.id} />
        <label htmlFor={`media-alt-${item.id}`} className={adminLabel}>
          Alt text
        </label>
        <input
          id={`media-alt-${item.id}`}
          name="alt"
          type="text"
          maxLength={300}
          defaultValue={item.alt}
          placeholder="Describe the image for screen readers"
          className={adminInput}
        />
        <SubmitButton className={`${adminButtonGhost} min-h-9 px-3.5 py-1.5 text-xs`} pendingLabel="Saving…">
          Save alt text
        </SubmitButton>
      </form>

      <form action={deleteMediaAction} className="mt-auto border-t border-line pt-4">
        <input type="hidden" name="id" value={item.id} />
        <SubmitButton
          className={`${adminButtonDanger} min-h-9 px-3.5 py-1.5 text-xs`}
          confirm={`Delete "${item.originalName}"? Anything on the site that links to this file will break.`}
          pendingLabel="Deleting…"
        >
          <Trash2 size={13} aria-hidden /> Delete file
        </SubmitButton>
      </form>
    </article>
  );
}

export default async function AdminMediaPage({ searchParams }: MediaPageProps): Promise<ReactElement> {
  await requireUser();
  const params = await searchParams;
  const items = await listMedia();
  const imageCount = items.filter((item) => item.kind === "image").length;
  const pdfCount = items.filter((item) => item.kind === "pdf").length;

  const successMessage =
    params.saved
      ? "File uploaded to the media library."
      : params.updated
        ? "Alt text updated."
        : params.deleted
          ? "File deleted."
          : undefined;

  return (
    <>
      <AdminHeader
        eyebrow="Library"
        title="Media"
        description="Upload images and PDFs once, then reuse their URLs in the profile, expertise groups, writing, work and resume."
      />

      <div className="space-y-4">
        <FormMessage error={params.error} />
        <FormMessage success={successMessage} />
      </div>

      <section className={`${adminCard} mt-6`} aria-labelledby="media-upload-heading">
        <p className="label text-ember">Upload</p>
        <h2 id="media-upload-heading" className="display mt-2 mb-1 text-3xl">
          Add a file
        </h2>
        <p className="mt-2 mb-5 max-w-3xl text-sm text-muted">
          Images are checked by type and dimensions, and PDFs by content, before they are stored. The URL is
          generated automatically; use the Profile portrait uploader for the main portrait if you prefer one step.
        </p>
        <MediaUploadForm />
      </section>

      <p className="mt-6 rounded-xl border border-ember/25 bg-card px-4 py-3 text-sm text-muted">
        <strong className="font-medium text-ink">Heads up:</strong> deleting a file that is used in content will
        break that link. If the file is the active resume PDF, the resume download is reset to the default CV
        automatically.
      </p>

      <section className="mt-8" aria-labelledby="media-library-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-3">
          <h2 id="media-library-heading" className="display text-3xl">
            Library
          </h2>
          <span className="label text-muted">
            {items.length} {items.length === 1 ? "file" : "files"} · {imageCount} images · {pdfCount} PDFs
          </span>
        </div>

        {items.length === 0 ? (
          <EmptyState
            title="No files yet."
            description="Upload an image or PDF above and it will appear here with its public URL and editable alt text."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
