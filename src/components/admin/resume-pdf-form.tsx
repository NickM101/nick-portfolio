"use client";

import { useActionState, useEffect, useState, type ChangeEvent, type ReactElement } from "react";
import { uploadResumePdfAction } from "@/app/admin/actions/resume";
import { initialActionState, type ActionState } from "@/lib/forms";
import { FieldError, FormMessage, RequiredMark, RequiredNote, adminInput, adminLabel } from "./ui";
import {
  SummaryGroup,
  SummaryItem,
  WizardActions,
  WizardPanel,
  WizardProgress,
  WizardStepHeader,
  firstErrorStepIndex,
  notSet,
  useWizardForm,
  type WizardStep,
} from "./wizard";

const FILE_INPUT =
  "block w-full cursor-pointer rounded-xl border border-line bg-paper px-3.5 py-2 text-sm text-ink file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-1.5 file:text-xs file:font-medium file:text-paper hover:file:bg-ember";

const STEPS: readonly WizardStep[] = [
  { id: "file", title: "Choose PDF", description: "Pick the PDF that should become the active resume download." },
  { id: "details", title: "Link label", description: "Optionally set the link label used for the PDF." },
  { id: "review", title: "Review & upload" },
];

interface SelectedFile {
  name: string;
  type: string;
  size: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Upload form that replaces the active resume PDF. */
export function ResumePdfForm(): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(uploadResumePdfAction, initialActionState);
  const { index, isReview, goTo, back, next, formRef } = useWizardForm(STEPS);

  const [file, setFile] = useState<SelectedFile | null>(null);
  const [alt, setAlt] = useState("");

  useEffect(() => {
    if (!state.fieldErrors) return;
    const target = firstErrorStepIndex(formRef.current, state.fieldErrors, STEPS);
    if (target >= 0) goTo(target);
  }, [state.fieldErrors, formRef, goTo]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const selected = event.currentTarget.files?.[0];
    setFile(selected ? { name: selected.name, type: selected.type, size: selected.size } : null);
  }

  return (
    <form ref={formRef} action={action} className="space-y-4" encType="multipart/form-data" noValidate>
      <FormMessage error={state.error} success={state.success} />
      <RequiredNote />
      <WizardProgress steps={STEPS} current={index} onSelect={goTo} />

      <WizardPanel stepId="file" active={index === 0}>
        <WizardStepHeader step={STEPS[0]!} index={0} total={STEPS.length} />
        <div>
          <label htmlFor="resume-file" className={adminLabel}>
            PDF file
            <RequiredMark />
          </label>
          <input
            id="resume-file"
            name="file"
            type="file"
            accept="application/pdf,.pdf"
            required
            onChange={handleFileChange}
            className={FILE_INPUT}
          />
          <FieldError message={state.fieldErrors?.file} />
          <p className="mt-1.5 text-xs text-muted">
            PDF only, up to 12 MB. The uploaded file also appears in the media library.
          </p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="details" active={index === 1}>
        <WizardStepHeader step={STEPS[1]!} index={1} total={STEPS.length} />
        <div>
          <label htmlFor="resume-alt" className={adminLabel}>
            Link label / alt text
          </label>
          <input
            id="resume-alt"
            name="alt"
            type="text"
            maxLength={240}
            value={alt}
            onChange={(event) => setAlt(event.target.value)}
            placeholder="Resume PDF"
            className={adminInput}
          />
          <FieldError message={state.fieldErrors?.alt} />
          <p className="mt-1.5 text-xs text-muted">
            Alt text is optional for a PDF; leave it blank to use “Resume PDF”.
          </p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="review" active={index === 2}>
        <WizardStepHeader step={STEPS[2]!} index={2} total={STEPS.length} />
        <SummaryGroup title="File" onEdit={() => goTo(0)}>
          <SummaryItem label="File" wide>
            {file ? (
              <>
                <span className="font-medium">{file.name}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {file.type || "Unknown type"} · {formatBytes(file.size)}
                </span>
              </>
            ) : (
              notSet("")
            )}
          </SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Link label" onEdit={() => goTo(1)}>
          <SummaryItem label="Link label" wide>
            {notSet(alt)}
          </SummaryItem>
        </SummaryGroup>
      </WizardPanel>

      <WizardActions
        canBack={index > 0}
        onBack={back}
        onNext={next}
        isReview={isReview}
        submitLabel="Upload and activate PDF"
        pendingLabel="Uploading…"
      />
    </form>
  );
}
