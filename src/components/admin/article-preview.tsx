"use client";

import type { ReactElement } from "react";
import { Markdown } from "@/components/markdown";

export interface ArticlePreviewProps {
  title: string;
  topic: string;
  excerpt: string;
  body: string;
  coverUrl: string;
  coverAlt: string;
  caption: string;
  credit: string;
  tags: string[];
  locale: string;
  contentType: string;
  disclosureType: string;
  forwardLooking: boolean;
  machineTranslated: boolean;
  authorName: string;
  publishedAt: string;
}

/** A live, scaled-down public article preview shown beside the editor. */
export function ArticlePreview({
  title,
  topic,
  excerpt,
  body,
  coverUrl,
  coverAlt,
  caption,
  credit,
  tags,
  locale,
  contentType,
  disclosureType,
  forwardLooking,
  machineTranslated,
  authorName,
  publishedAt,
}: ArticlePreviewProps): ReactElement {
  const disclosures: string[] = [];
  if (disclosureType === "sponsored") disclosures.push("Sponsored content");
  if (disclosureType === "press_release") disclosures.push("Press release");
  if (forwardLooking) disclosures.push("Forward-looking statements");
  if (machineTranslated) disclosures.push("Machine-assisted translation");
  const date = publishedAt ? new Date(publishedAt) : null;
  const dateLabel = date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date)
    : "";

  return (
    <div className="bg-paper-deep text-ink">
      <div className="px-4 py-5 sm:px-6">
        <p className="label flex flex-wrap items-center gap-x-2 gap-y-1 text-ember">
          <span>{topic || "Topic"}</span>
          <span aria-hidden className="size-1 rounded-full bg-current" />
          <span className="capitalize text-muted">{contentType || "blog"}</span>
          <span aria-hidden className="size-1 rounded-full bg-current" />
          <span className="text-muted">{locale || "en-US"}</span>
        </p>
        <h1 className="display mt-2 text-balance text-2xl leading-tight sm:text-3xl">
          {title || "Untitled article"}
        </h1>
        {excerpt ? <p className="mt-2 text-sm leading-relaxed text-muted">{excerpt}</p> : null}
        <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-2 text-xs text-muted">
          <div className="flex gap-1">
            <dt className="label">By</dt>
            <dd>{authorName || "Author"}</dd>
          </div>
          {dateLabel ? (
            <div className="flex gap-1">
              <dt className="label">Published</dt>
              <dd>{dateLabel}</dd>
            </div>
          ) : null}
        </dl>
        {disclosures.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Preview disclosures">
            {disclosures.map((notice) => (
              <li key={notice} className="rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 text-[0.68rem] text-ember">
                {notice}
              </li>
            ))}
          </ul>
        ) : null}
        {coverUrl ? (
          <figure className="mt-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={coverUrl} alt={coverAlt || title} className="aspect-[16/9] w-full rounded-xl object-cover" />
            {caption || credit ? (
              <figcaption className="mt-1 text-[0.68rem] text-muted">
                {caption} {credit ? `Credit: ${credit}` : ""}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </div>
      <div className="border-t border-line bg-paper-deep px-4 py-5 sm:px-6">
        {body.trim() ? (
          <Markdown content={body} variant="book" className="text-[0.95rem]" />
        ) : (
          <p className="text-sm text-muted">Your article body will appear here as you write.</p>
        )}
        {tags.length > 0 ? (
          <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-3" aria-label="Preview tags">
            {tags.map((tag) => (
              <li key={tag} className="rounded-full bg-card px-2.5 py-1 text-xs shadow-[inset_0_0_0_1px_var(--color-line)]">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
