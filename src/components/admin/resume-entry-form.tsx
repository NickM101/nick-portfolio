"use client";

import { useActionState, useEffect, useMemo, useState, type ReactElement } from "react";
import type { ResumeEntry, ResumeEntryKind } from "@/content/types";
import { saveResumeEntryAction } from "@/app/admin/actions/resume";
import { initialActionState, type ActionState } from "@/lib/forms";
import {
  RequiredMark,
  RequiredNote,
  FieldError,
  FormMessage,
  adminInput,
  adminLabel,
  adminTextarea,
} from "./ui";
import {
  SummaryGroup,
  SummaryItem,
  WizardActions,
  WizardPanel,
  WizardProgress,
  WizardStepHeader,
  firstErrorStepIndex,
  notSet,
  truncate,
  useWizardForm,
  type WizardStep,
} from "./wizard";

const RESUME_KIND_OPTIONS: ReadonlyArray<{ value: ResumeEntryKind; label: string }> = [
  { value: "experience", label: "Experience" },
  { value: "education", label: "Education" },
  { value: "skill-group", label: "Skill group" },
  { value: "credential", label: "Credential / Award" },
];

function kindLabel(kind: ResumeEntryKind): string {
  return RESUME_KIND_OPTIONS.find((option) => option.value === kind)?.label ?? kind;
}

function parseBullets(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

interface ResumeEntryFormProps {
  /** When present the form edits this entry; otherwise it creates a new one. */
  entry?: ResumeEntry;
}

export function ResumeEntryForm({ entry }: ResumeEntryFormProps): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveResumeEntryAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const idPrefix = entry ? `entry-${entry.id}` : "entry-new";

  const steps = useMemo<readonly WizardStep[]>(
    () => [
      { id: "role", title: "Section & role", description: "Pick the section this entry belongs to and give it a title." },
      { id: "organization", title: "Organization & dates", description: "Where it happened and when." },
      { id: "details", title: "Details", description: "Add a short description and supporting bullets." },
      { id: "review", title: entry ? "Review & save" : "Review & add" },
    ],
    [entry],
  );

  const { index, isReview, goTo, back, next, formRef } = useWizardForm(steps);

  const [kind, setKind] = useState<ResumeEntryKind>(entry?.kind ?? "experience");
  const [title, setTitle] = useState(entry?.title ?? "");
  const [sortOrder, setSortOrder] = useState(String(entry?.sortOrder ?? 0));
  const [organization, setOrganization] = useState(entry?.organization ?? "");
  const [location, setLocation] = useState(entry?.location ?? "");
  const [startDate, setStartDate] = useState(entry?.startDate ?? "");
  const [endDate, setEndDate] = useState(entry?.endDate ?? "");
  const [current, setCurrent] = useState(entry?.current ?? false);
  const [description, setDescription] = useState(entry?.description ?? "");
  const [bullets, setBullets] = useState(entry?.bullets.join("\n") ?? "");

  useEffect(() => {
    if (!state.fieldErrors) return;
    const target = firstErrorStepIndex(formRef.current, state.fieldErrors, steps);
    if (target >= 0) goTo(target);
  }, [state.fieldErrors, formRef, goTo, steps]);

  const bulletsList = parseBullets(bullets);

  return (
    <form ref={formRef} action={action} className="space-y-4" noValidate>
      {entry ? <input type="hidden" name="id" value={entry.id} /> : null}
      <FormMessage error={state.error} success={state.success} />
      <RequiredNote />
      <WizardProgress steps={steps} current={index} onSelect={goTo} />

      <WizardPanel stepId="role" active={index === 0}>
        <WizardStepHeader step={steps[0]!} index={0} total={steps.length} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-kind`} className={adminLabel}>
              Section
              <RequiredMark />
            </label>
            <select
              id={`${idPrefix}-kind`}
              name="kind"
              required
              value={kind}
              onChange={(event) => setKind(event.target.value as ResumeEntryKind)}
              className={adminInput}
            >
              {RESUME_KIND_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError message={errors.kind} />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-sortOrder`} className={adminLabel}>
              Sort order
            </label>
            <input
              id={`${idPrefix}-sortOrder`}
              name="sortOrder"
              type="number"
              min={0}
              max={9999}
              step={1}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              className={adminInput}
            />
            <FieldError message={errors.sortOrder} />
            <p className="mt-1.5 text-xs text-muted">Lower numbers appear first within the section.</p>
          </div>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-title`} className={adminLabel}>
            Title
            <RequiredMark />
          </label>
          <input
            id={`${idPrefix}-title`}
            name="title"
            type="text"
            required
            minLength={2}
            maxLength={160}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Software Engineer, or BSc Computer Science"
            className={adminInput}
          />
          <FieldError message={errors.title} />
        </div>
      </WizardPanel>

      <WizardPanel stepId="organization" active={index === 1}>
        <WizardStepHeader step={steps[1]!} index={1} total={steps.length} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-organization`} className={adminLabel}>
              Organization
            </label>
            <input
              id={`${idPrefix}-organization`}
              name="organization"
              type="text"
              maxLength={160}
              value={organization}
              onChange={(event) => setOrganization(event.target.value)}
              placeholder="Company, institution or issuer"
              className={adminInput}
            />
            <FieldError message={errors.organization} />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-location`} className={adminLabel}>
              Location
            </label>
            <input
              id={`${idPrefix}-location`}
              name="location"
              type="text"
              maxLength={120}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Nairobi, Kenya · Remote"
              className={adminInput}
            />
            <FieldError message={errors.location} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-startDate`} className={adminLabel}>
              Start date
            </label>
            <input
              id={`${idPrefix}-startDate`}
              name="startDate"
              type="text"
              maxLength={40}
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              placeholder="Jan 2023"
              className={adminInput}
            />
            <FieldError message={errors.startDate} />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-endDate`} className={adminLabel}>
              End date
            </label>
            <input
              id={`${idPrefix}-endDate`}
              name="endDate"
              type="text"
              maxLength={40}
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              placeholder="Dec 2025 — ignored while current"
              className={adminInput}
            />
            <FieldError message={errors.endDate} />
          </div>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-current`} className="flex w-fit cursor-pointer items-center gap-2.5 text-sm font-medium">
            <input
              id={`${idPrefix}-current`}
              name="current"
              type="checkbox"
              checked={current}
              onChange={(event) => setCurrent(event.target.checked)}
              className="size-4 accent-ember"
            />
            Current role / ongoing
          </label>
        </div>
      </WizardPanel>

      <WizardPanel stepId="details" active={index === 2}>
        <WizardStepHeader step={steps[2]!} index={2} total={steps.length} />
        <div>
          <label htmlFor={`${idPrefix}-description`} className={adminLabel}>
            Description
          </label>
          <textarea
            id={`${idPrefix}-description`}
            name="description"
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="A short summary of the role, programme or group."
            className={adminTextarea}
          />
          <FieldError message={errors.description} />
        </div>

        <div>
          <label htmlFor={`${idPrefix}-bullets`} className={adminLabel}>
            Bullets
          </label>
          <textarea
            id={`${idPrefix}-bullets`}
            name="bullets"
            rows={6}
            value={bullets}
            onChange={(event) => setBullets(event.target.value)}
            placeholder={"One bullet per line, for example:\nBuilt the internal operations platform used by three teams\nCut manual reporting time by 40%"}
            className={adminTextarea}
          />
          <FieldError message={errors.bullets} />
          <p className="mt-1.5 text-xs text-muted">
            One bullet per line, up to 12. Leading dashes or asterisks are removed automatically.
          </p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="review" active={index === 3}>
        <WizardStepHeader step={steps[3]!} index={3} total={steps.length} />

        <SummaryGroup title="Section & role" onEdit={() => goTo(0)}>
          <SummaryItem label="Section">{kindLabel(kind)}</SummaryItem>
          <SummaryItem label="Title">{notSet(title)}</SummaryItem>
          <SummaryItem label="Sort order">{sortOrder.trim() === "" ? "0" : sortOrder}</SummaryItem>
        </SummaryGroup>

        <SummaryGroup title="Organization & dates" onEdit={() => goTo(1)}>
          <SummaryItem label="Organization">{notSet(organization)}</SummaryItem>
          <SummaryItem label="Location">{notSet(location)}</SummaryItem>
          <SummaryItem label="Start date">{notSet(startDate)}</SummaryItem>
          <SummaryItem label="Current">{current ? "Yes" : "No"}</SummaryItem>
          <SummaryItem label="End date">
            {current ? "Present" : notSet(endDate)}
          </SummaryItem>
        </SummaryGroup>

        <SummaryGroup title="Details" onEdit={() => goTo(2)}>
          <SummaryItem label="Description" wide>
            {description.trim() ? truncate(description, 180) : notSet(description)}
          </SummaryItem>
          <SummaryItem label="Bullets" wide>
            {bulletsList.length > 0 ? (
              <>
                <span>
                  {bulletsList.length} {bulletsList.length === 1 ? "bullet" : "bullets"}
                </span>
                <span className="mt-1 block text-muted">{truncate(bulletsList.join("\n"), 180)}</span>
              </>
            ) : (
              notSet("")
            )}
          </SummaryItem>
        </SummaryGroup>
      </WizardPanel>

      <WizardActions
        canBack={index > 0}
        onBack={back}
        onNext={next}
        isReview={isReview}
        submitLabel={entry ? "Save changes" : "Add entry"}
        pendingLabel="Saving…"
      />
    </form>
  );
}
