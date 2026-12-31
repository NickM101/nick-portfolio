import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import type { ResumeEntry, ResumeEntryKind } from "@/content/types";
import { requireUser } from "@/lib/auth";
import { getResumePdfUrl, listResumeEntries } from "@/lib/data/settings";
import { clearResumePdfAction, deleteResumeEntryAction } from "@/app/admin/actions/resume";
import { ResumeEntryForm } from "@/components/admin/resume-entry-form";
import { ResumePdfForm } from "@/components/admin/resume-pdf-form";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  AdminHeader,
  EmptyState,
  FormMessage,
  adminButton,
  adminButtonDanger,
  adminButtonGhost,
  adminCard,
} from "@/components/admin/ui";

export const metadata: Metadata = { title: "Resume" };

const KIND_SECTIONS: ReadonlyArray<{ kind: ResumeEntryKind; label: string; description: string }> = [
  { kind: "experience", label: "Experience", description: "Roles, engagements and work history." },
  { kind: "education", label: "Education", description: "Degrees, programmes and training." },
  { kind: "skill-group", label: "Skills", description: "Grouped capabilities shown as skill blocks." },
  { kind: "credential", label: "Credentials", description: "Certifications, awards and recognition." },
];

interface ResumePageProps {
  searchParams: Promise<{ saved?: string; deleted?: string; error?: string }>;
}

function savedMessage(saved?: string): string | undefined {
  if (saved === "pdf") return "Resume PDF updated and set as the active download.";
  if (saved === "pdf-cleared") return "Active PDF cleared. The site now falls back to the default CV file.";
  if (saved === "1") return "Resume entry saved.";
  return undefined;
}

function EntryCard({ entry }: { entry: ResumeEntry }): ReactElement {
  const dates = [entry.startDate, entry.current ? "Present" : entry.endDate].filter(Boolean).join(" – ");
  const meta = [entry.organization, entry.location].filter(Boolean).join(" · ");

  return (
    <article className={`${adminCard} flex flex-col gap-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="display text-2xl">{entry.title}</h3>
          {meta ? <p className="mt-1.5 text-sm text-muted">{meta}</p> : null}
          {dates ? <p className="label mt-2 text-muted">{dates}</p> : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <span className="label rounded-full border border-line bg-paper px-2.5 py-1 text-[0.62rem] text-muted">
            Order {entry.sortOrder}
          </span>
          <Link
            href={`/admin/resume/${entry.id}`}
            className={`${adminButtonGhost} min-h-9 px-3.5 py-1.5 text-xs`}
          >
            <Pencil size={13} aria-hidden /> Edit
          </Link>
        </div>
      </div>

      {entry.description ? (
        <p className="text-sm leading-relaxed whitespace-pre-line text-muted">{entry.description}</p>
      ) : null}

      {entry.bullets.length > 0 ? (
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-ember">
          {entry.bullets.map((bullet, index) => (
            <li key={`${entry.id}-bullet-${index}`}>{bullet}</li>
          ))}
        </ul>
      ) : null}

      <form action={deleteResumeEntryAction} className="border-t border-line pt-4">
        <input type="hidden" name="id" value={entry.id} />
        <SubmitButton
          className={`${adminButtonDanger} min-h-9 px-3.5 py-1.5 text-xs`}
          confirm={`Delete "${entry.title}"? This cannot be undone.`}
          pendingLabel="Deleting…"
        >
          <Trash2 size={13} aria-hidden /> Delete
        </SubmitButton>
      </form>
    </article>
  );
}

export default async function AdminResumePage({ searchParams }: ResumePageProps): Promise<ReactElement> {
  await requireUser();
  const params = await searchParams;
  const [entries, pdfUrl] = await Promise.all([listResumeEntries(), getResumePdfUrl()]);

  return (
    <>
      <AdminHeader
        eyebrow="Content"
        title="Resume"
        description="Manage the CV download used across the site, plus optional resume entries."
        actions={
          <Link href="#add-entry" className={adminButton}>
            <Plus size={15} aria-hidden /> Add entry
          </Link>
        }
      />

      <div className="space-y-4">
        <FormMessage error={params.error} />
        <FormMessage success={savedMessage(params.saved)} />
        <FormMessage success={params.deleted ? "Resume entry deleted." : undefined} />
      </div>

      <section className={`${adminCard} mt-6`} aria-labelledby="resume-pdf-heading">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
          <div>
            <p className="label text-ember">CV download</p>
            <h2 id="resume-pdf-heading" className="display mt-2 text-3xl">
              Resume PDF
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              This file is what visitors download from the CV buttons across the site.
              Uploading a new PDF replaces the active download immediately; the previous file stays in the
              media library until you delete it there.
            </p>
            <div className="mt-5 rounded-xl border border-line bg-paper p-4">
              <p className="label text-muted">Active file</p>
              {pdfUrl ? (
                <>
                  <a
                    href={pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex max-w-full items-center gap-1.5 font-medium break-all text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember"
                  >
                    <FileText size={15} aria-hidden className="shrink-0" />
                    <span className="break-all">{pdfUrl}</span>
                    <ArrowUpRight size={14} aria-hidden className="shrink-0" />
                  </a>
                  <form action={clearResumePdfAction} className="mt-4">
                    <SubmitButton
                      className={`${adminButtonDanger} min-h-9 px-3.5 py-1.5 text-xs`}
                      confirm="Stop using the uploaded PDF and fall back to the default CV file?"
                      pendingLabel="Resetting…"
                    >
                      <Trash2 size={13} aria-hidden /> Use default CV instead
                    </SubmitButton>
                  </form>
                </>
              ) : (
                <p className="mt-2 text-sm text-ink">
                  Using default <code className="rounded bg-paper-deep px-1.5 py-0.5 text-xs">public/cv</code> file.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-line bg-paper/40 p-4 sm:p-5">
            <h3 className="display text-xl">Upload a new PDF</h3>
            <p className="mt-1 mb-4 text-sm text-muted">
              Choose a PDF and it becomes the active resume download as soon as the upload finishes.
            </p>
            <ResumePdfForm />
          </div>
        </div>
      </section>

      {entries.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No resume entries yet."
            description="Add your first role, degree or skill group below to keep a structured record in admin."
            action={
              <Link href="#add-entry" className={adminButton}>
                <Plus size={15} aria-hidden /> Add entry
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {KIND_SECTIONS.map((section) => {
            const items = entries.filter((entry) => entry.kind === section.kind);
            return (
              <section key={section.kind} aria-labelledby={`resume-section-${section.kind}`}>
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-3">
                  <div>
                    <h2 id={`resume-section-${section.kind}`} className="display text-3xl">
                      {section.label}
                    </h2>
                    <p className="mt-1 text-sm text-muted">{section.description}</p>
                  </div>
                  <span className="label text-muted">
                    {items.length} {items.length === 1 ? "entry" : "entries"}
                  </span>
                </div>
                {items.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-line bg-paper/50 px-5 py-6 text-sm text-muted">
                    Nothing in {section.label} yet. Choose “{section.label}” as the section in the add form below.
                  </p>
                ) : (
                  <div className="grid gap-4 xl:grid-cols-2">
                    {items.map((entry) => (
                      <EntryCard key={entry.id} entry={entry} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      <section id="add-entry" className={`${adminCard} mt-10 scroll-mt-24`} aria-labelledby="add-entry-heading">
        <p className="label text-ember">New entry</p>
        <h2 id="add-entry-heading" className="display mt-2 text-3xl">
          Add an entry
        </h2>
        <p className="mt-2 mb-6 max-w-2xl text-sm text-muted">
          Entries are grouped by section, ordered by the sort number (lowest first), and kept in admin only.
        </p>
        <ResumeEntryForm />
      </section>
    </>
  );
}
