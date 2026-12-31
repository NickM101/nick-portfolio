"use client";

import { useEffect, useState, type ReactElement } from "react";
import { CheckCircle2, CircleAlert, CircleDashed, ExternalLink } from "lucide-react";

export interface PublishChecksProps {
  slug: string;
  publishedAt: string | null;
  updatedAt: string;
  canonicalUrl: string | null;
  robotsIndex: boolean;
}

/** Post-publish sanity checks shown on the edit screen for live/scheduled articles. */
export function PublishChecks({
  slug,
  publishedAt,
  updatedAt,
  canonicalUrl,
  robotsIndex,
}: PublishChecksProps): ReactElement {
  const path = `/writing/${slug}`;
  const [status, setStatus] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(path, { method: "HEAD", cache: "no-store" })
      .then((response) => {
        if (active) setStatus(response.status);
      })
      .catch(() => {
        if (active) setStatus(0);
      })
      .finally(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, [path]);

  const ok = status === 200;
  const itemClass = "flex items-start gap-2 text-xs";

  return (
    <section className="rounded-2xl border border-line bg-card p-4" aria-label="Post-publish checks">
      <h2 className="label text-ember">Post-publish checks</h2>
      <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
        <li className={itemClass}>
          {!checked ? (
            <CircleDashed size={14} aria-hidden className="mt-0.5 shrink-0 text-muted" />
          ) : ok ? (
            <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-forest" />
          ) : (
            <CircleAlert size={14} aria-hidden className="mt-0.5 shrink-0 text-ember" />
          )}
          <span>
            HTTP status: {checked ? (status === 200 ? "200 OK" : status === 0 ? "unreachable" : status) : "checking…"}
          </span>
        </li>
        <li className={itemClass}>
          <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-forest" />
          <span>
            Canonical:{" "}
            <a
              href={canonicalUrl || path}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-ember underline decoration-ember/30 underline-offset-2"
            >
              {canonicalUrl || path} <ExternalLink size={10} aria-hidden className="inline" />
            </a>
          </span>
        </li>
        <li className={itemClass}>
          <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-forest" />
          <span>
            Sitemap:{" "}
            <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="font-medium text-ember underline decoration-ember/30 underline-offset-2">
              /sitemap.xml <ExternalLink size={10} aria-hidden className="inline" />
            </a>{" "}
            (cache refreshes within ~1 minute)
          </span>
        </li>
        <li className={itemClass}>
          <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-forest" />
          <span>
            dateModified: <time dateTime={updatedAt}>{new Date(updatedAt).toLocaleString()}</time>
          </span>
        </li>
        <li className={itemClass}>
          <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-forest" />
          <span>Published: {publishedAt ? new Date(publishedAt).toLocaleString() : "Not set"}</span>
        </li>
        <li className={itemClass}>
          <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-forest" />
          <span>
            UTM campaign:{" "}
            <code className="break-all rounded bg-paper px-1 py-0.5 font-mono text-[0.68rem]">
              {path}?utm_source=portfolio&utm_medium=article&utm_campaign={slug}
            </code>
          </span>
        </li>
        <li className={itemClass}>
          {robotsIndex ? (
            <CheckCircle2 size={14} aria-hidden className="mt-0.5 shrink-0 text-forest" />
          ) : (
            <CircleAlert size={14} aria-hidden className="mt-0.5 shrink-0 text-ember" />
          )}
          <span>Robots: {robotsIndex ? "index, follow allowed" : "noindex configured"}</span>
        </li>
      </ul>
    </section>
  );
}
