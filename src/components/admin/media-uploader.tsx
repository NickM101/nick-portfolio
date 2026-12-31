"use client";

import { useRef, useState, type ChangeEvent, type ReactElement } from "react";
import { ImageIcon, LoaderCircle, Trash2, Upload } from "lucide-react";
import type { MediaItem } from "@/content/types";
import { RequiredMark, adminInput, adminLabel } from "./ui";

interface MediaUploaderProps {
  /** Form field name for the resulting URL (or media id when `valueField="id"`). */
  name: string;
  /** Form field name for alt text. Omit when editing a PDF. */
  altName?: string;
  initialUrl?: string | null;
  initialAlt?: string;
  initialId?: string | null;
  /** "url" stores the public /media/... URL; "id" stores the media id (used for the resume PDF). */
  valueField?: "url" | "id";
  label?: string;
  hint?: string;
  accept?: string;
  /** Restrict the library type through client-side validation before upload. */
  kind?: "image" | "pdf" | "any";
  required?: boolean;
  /** Require alt text even before a file/URL is present (e.g. the profile portrait). */
  altRequired?: boolean;
  onUrlChange?: (url: string) => void;
  onAltChange?: (alt: string) => void;
}

/** Uploads to /api/admin/upload and feeds the returned URL/id + alt into the surrounding form. */
export function MediaUploader({
  name,
  altName,
  initialUrl = "",
  initialAlt = "",
  initialId = null,
  valueField = "url",
  label = "File",
  hint,
  accept = "image/jpeg,image/png,image/webp,image/gif,image/avif",
  kind = "image",
  required = false,
  altRequired = false,
  onUrlChange,
  onAltChange,
}: MediaUploaderProps): ReactElement {
  const [url, setUrl] = useState(initialUrl ?? "");
  const [alt, setAlt] = useState(initialAlt ?? "");
  const [mediaId, setMediaId] = useState(initialId ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const altIsRequired = kind === "image" && Boolean(altName) && (altRequired || url.trim() !== "");

  const onFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);

    if (kind === "image" && !file.type.startsWith("image/")) {
      setError("Choose an image file.");
      event.target.value = "";
      return;
    }
    if (kind === "pdf" && file.type !== "application/pdf") {
      setError("Choose a PDF file.");
      event.target.value = "";
      return;
    }
    if (kind === "image" && altName && !alt.trim()) {
      setError("Add alt text for the image before uploading.");
      event.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      if (altName) body.set("alt", alt);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await response.json().catch(() => ({}))) as { media?: MediaItem; error?: string };
      if (!response.ok || !data.media) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      setUrl(data.media.url);
      onUrlChange?.(data.media.url);
      setMediaId(data.media.id);
      if (!alt && data.media.alt) {
        setAlt(data.media.alt);
        onAltChange?.(data.media.alt);
      }
      if (altName && kind === "pdf") setAlt(file.name);
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <span className={adminLabel}>
        {label}
        {required ? <RequiredMark /> : null}
      </span>
      <input type="hidden" name={name} value={valueField === "id" ? mediaId : url} />
      {valueField === "id" && altName ? <input type="hidden" name={altName} value={alt} /> : null}

      {altName ? (
        <div>
          <label className="label mb-1 block text-muted" htmlFor={`${altName}-input`}>
            Alt text
            {altIsRequired ? <RequiredMark /> : null}{" "}
            {kind !== "pdf" ? <span className="normal-case tracking-normal">(describe the image)</span> : null}
          </label>
          <input
            id={`${altName}-input`}
            type="text"
            name={altName}
            value={alt}
            onChange={(event) => {
              setAlt(event.target.value);
              onAltChange?.(event.target.value);
            }}
            maxLength={240}
            required={altIsRequired}
            aria-required={altIsRequired || undefined}
            placeholder={kind === "pdf" ? "Resume PDF" : "What is shown in the image?"}
            className={adminInput}
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-3 rounded-xl border border-line bg-paper p-2.5 sm:flex-row sm:items-center">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-paper-deep">
          {url && kind !== "pdf" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : url && kind === "pdf" ? (
            <a href={url} target="_blank" rel="noreferrer" className="px-2 text-center text-xs font-medium text-ember underline">
              PDF
            </a>
          ) : (
            <ImageIcon size={22} aria-hidden className="text-muted/50" />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-medium transition hover:border-ink/40 disabled:opacity-60"
            >
              {uploading ? <LoaderCircle size={14} aria-hidden className="animate-spin" /> : <Upload size={14} aria-hidden />}
              {uploading ? "Uploading…" : url ? "Replace file" : "Upload file"}
            </button>
            {url || mediaId ? (
              <button
                type="button"
                onClick={() => {
                  setUrl("");
                  setMediaId("");
                  onUrlChange?.("");
                }}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-muted transition hover:text-ember"
              >
                <Trash2 size={13} aria-hidden /> Remove
              </button>
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept={accept}
            aria-label={`Upload ${label}`}
            onChange={onFile}
            className="sr-only"
            tabIndex={-1}
          />
          <input
            type="text"
            aria-label={`${label} URL`}
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              onUrlChange?.(event.target.value);
            }}
            placeholder="Upload a file or paste /media/… or https://…"
            required={required}
            aria-required={required || undefined}
            className={adminInput}
          />
        </div>
      </div>
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs text-ember">
          {error}
        </p>
      ) : null}
    </div>
  );
}
