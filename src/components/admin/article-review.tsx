"use client";

import type { ReactElement, ReactNode } from "react";
import { CheckCircle2, Circle, Pencil } from "lucide-react";
import { ArticlePreview, type ArticlePreviewProps } from "./article-preview";

export interface ReviewCardItem {
  label: string;
  value: ReactNode;
}

export interface ReviewCardData {
  id: string;
  title: string;
  stepIndex: number;
  complete: boolean;
  items: ReviewCardItem[];
}

export interface ReadinessItem {
  label: string;
  ready: boolean;
  hint?: string;
}

/** Review dashboard for the article wizard: readiness checks, section cards and a live preview. */
export function ArticleReview({
  heading,
  description,
  cards,
  readiness,
  preview,
  onEdit,
}: {
  heading: string;
  description: string;
  cards: ReviewCardData[];
  readiness: ReadinessItem[];
  preview: ArticlePreviewProps;
  onEdit: (stepIndex: number) => void;
}): ReactElement {
  const readyCount = readiness.filter((item) => item.ready).length;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="display text-xl">{heading}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1 text-xs font-medium">
          {readyCount === readiness.length ? (
            <CheckCircle2 size={14} aria-hidden className="text-forest" />
          ) : (
            <Circle size={14} aria-hidden className="text-muted" />
          )}
          {readyCount} of {readiness.length} checks ready
        </span>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="min-w-0 space-y-4">
          <section aria-label="Readiness checks" className="rounded-xl border border-line bg-paper/50 p-3">
            <h3 className="label text-muted">Readiness</h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {readiness.map((item) => (
                <li key={item.label} className="flex items-start gap-2 text-sm">
                  {item.ready ? (
                    <CheckCircle2 size={15} aria-hidden className="mt-0.5 shrink-0 text-forest" />
                  ) : (
                    <Circle size={15} aria-hidden className="mt-0.5 shrink-0 text-amber-700" />
                  )}
                  <span className="min-w-0">
                    <span className="block font-medium leading-5">{item.label}</span>
                    {item.hint ? <span className="block text-xs text-muted">{item.hint}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-3 sm:grid-cols-2">
            {cards.map((card) => (
              <section
                key={card.id}
                className="flex min-w-0 flex-col rounded-xl border border-line bg-paper/50 p-3"
              >
                <header className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                    {card.complete ? (
                      <CheckCircle2 size={14} aria-hidden className="text-forest" />
                    ) : (
                      <Circle size={14} aria-hidden className="text-amber-700" />
                    )}
                    {card.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => onEdit(card.stepIndex)}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-ember transition hover:bg-ember/10"
                  >
                    <Pencil size={11} aria-hidden /> Edit
                  </button>
                </header>
                <dl className="space-y-1.5 text-xs leading-5">
                  {card.items.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <dt className="label inline text-muted">{item.label}: </dt>
                      <dd className="inline break-words text-ink [overflow-wrap:anywhere]">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </div>

        <aside className="min-w-0">
          <div className="lg:sticky lg:top-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-card">
              <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
                <h3 className="label text-ember">Live preview</h3>
                <span className="text-[0.68rem] text-muted">Updates from your fields</span>
              </header>
              <div className="max-h-[70vh] overflow-auto">
                <ArticlePreview {...preview} />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
