import type { ReactElement, ReactNode } from "react";

export const adminInput =
  "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-ember focus:ring-2 focus:ring-ember/15 disabled:opacity-60";
export const adminTextarea = `${adminInput} min-h-28 resize-y leading-relaxed`;
export const adminLabel = "label mb-1.5 block text-muted";
export const adminCard = "rounded-2xl border border-line bg-card p-5 sm:p-6";
export const adminButton =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper transition hover:bg-ember disabled:cursor-wait disabled:opacity-60";
export const adminButtonGhost =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium text-ink transition hover:border-ink/40 disabled:opacity-60";
export const adminButtonDanger =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-ember/30 bg-ember/10 px-4 py-2 text-sm font-medium text-ember transition hover:bg-ember hover:text-paper disabled:opacity-60";
export const adminButtonSm =
  "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-paper transition hover:bg-ember disabled:cursor-wait disabled:opacity-60";
export const adminButtonGhostSm =
  "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40 disabled:opacity-60";
export const adminButtonDangerSm =
  "inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border border-ember/30 bg-ember/10 px-3 py-1.5 text-xs font-medium text-ember transition hover:bg-ember hover:text-paper disabled:opacity-60";
export const adminLink = "font-medium text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember";

const STATUS_STYLE: Record<string, string> = {
  published: "border-forest/25 bg-forest/10 text-forest",
  scheduled: "border-amber-700/25 bg-amber-500/10 text-amber-800",
  draft: "border-line bg-paper text-muted",
  legal_review: "border-sky-700/25 bg-sky-500/10 text-sky-800",
  exec_approval: "border-violet-700/25 bg-violet-500/10 text-violet-800",
  archived: "border-line bg-paper-deep text-muted line-through",
};

export function StatusBadge({ status }: { status: string }): ReactElement {
  return (
    <span className={`label inline-flex items-center rounded-full border px-2.5 py-1 text-[0.62rem] ${STATUS_STYLE[status] ?? STATUS_STYLE.draft}`}>
      {status.replace("_", " ")}
    </span>
  );
}

export function AdminHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}): ReactElement {
  return (
    <header className="mb-3 flex flex-col gap-2 border-b border-line pb-2 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? <p className="label text-ember">{eyebrow}</p> : null}
        <h1 className="display mt-1.5 text-3xl sm:text-4xl">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

/**
 * Visible asterisk for required fields. Drawn with a pseudo-element so it does
 * not alter the label's text content or accessible name; inputs also carry `required`.
 */
export function RequiredMark(): ReactElement {
  return <span aria-hidden className="text-ember before:ml-1 before:content-['*']" />;
}

/** Legend shown at the top of forms that use RequiredMark. */
export function RequiredNote(): ReactElement {
  return (
    <p className="text-xs text-muted">
      <span aria-hidden className="text-ember">
        *
      </span>{" "}
      Required field
    </p>
  );
}

export function FieldError({ message }: { message?: string }): ReactElement | null {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-xs text-ember">
      {message}
    </p>
  );
}

export function FormMessage({ error, success }: { error?: string; success?: string }): ReactElement | null {
  if (!error && !success) return null;
  return (
    <p
      role={error ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm ${
        error ? "border-ember/30 bg-ember/10 text-ember" : "border-forest/25 bg-forest/10 text-forest"
      }`}
    >
      {error ?? success}
    </p>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}): ReactElement {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-paper/50 px-6 py-12 text-center">
      <p className="display text-2xl">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}
