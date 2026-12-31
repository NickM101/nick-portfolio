"use client";

import { useActionState, useEffect, useState, type ChangeEvent, type ReactElement } from "react";
import { uploadMediaAction } from "@/app/admin/actions/media";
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
  { id: "file", title: "Choose file", description: "Pick an image or PDF to add to the media library." },
  { id: "details", title: "Alt text", description: "Describe the image, or optionally title the PDF." },
  { id: "review", title: "Review & upload" },
];

interface SelectedFile {
  name: string;
  type: string;
  size: number;
  isImage: boolean;
}

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|gif|avif)$/i;

function isImageFile(file: File): boolean {
  return /^image\//i.test(file.type) || IMAGE_EXTENSION.test(file.name);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Upload form for the media library: image or PDF plus optional alt text. */
export function MediaUploadForm(): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(uploadMediaAction, initialActionState);
  const { index, isReview, goTo, back, next, formRef } = useWizardForm(STEPS);

  const [file, setFile] = useState<SelectedFile | null>(null);
  const [alt, setAlt] = useState("");
  const isImage = file?.isImage ?? false;

  useEffect(() => {
    if (!state.fieldErrors) return;
    const target = firstErrorStepIndex(formRef.current, state.fieldErrors, STEPS);
    if (target >= 0) goTo(target);
  }, [state.fieldErrors, formRef, goTo]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const selected = event.currentTarget.files?.[0];
    setFile(
      selected
        ? {
            name: selected.name,
            type: selected.type,
            size: selected.size,
            isImage: isImageFile(selected),
          }
        : null,
    );
  }

  return (
    <form ref={formRef} action={action} className="space-y-4" encType="multipart/form-data" noValidate>
      <FormMessage error={state.error} success={state.success} />
      <RequiredNote />
      <WizardProgress steps={STEPS} current={index} onSelect={goTo} />

      <WizardPanel stepId="file" active={index === 0}>
        <WizardStepHeader step={STEPS[0]!} index={0} total={STEPS.length} />
        <div>
          <label htmlFor="media-file" className={adminLabel}>
            File
            <RequiredMark />
          </label>
          <input
            id="media-file"
            name="file"
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf,.pdf"
            onChange={handleFileChange}
            className={FILE_INPUT}
          />
          <FieldError message={state.fieldErrors?.file} />
          <p className="mt-1.5 text-xs text-muted">JPEG, PNG, WebP, GIF or AVIF up to 8 MB, or a PDF up to 12 MB.</p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="details" active={index === 1}>
        <WizardStepHeader step={STEPS[1]!} index={1} total={STEPS.length} />
        <div>
          <label htmlFor="media-alt" className={adminLabel}>
            Alt text
            {isImage ? <RequiredMark /> : null}
          </label>
          <input
            id="media-alt"
            name="alt"
            type="text"
            maxLength={300}
            required={isImage}
            value={alt}
            onChange={(event) => setAlt(event.target.value)}
            placeholder="Describe the image for screen readers"
            className={adminInput}
          />
          <FieldError message={state.fieldErrors?.alt} />
          <p className="mt-1.5 text-xs text-muted">
            Required for images. For PDFs this can be the document title.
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
                  {file.type || (file.isImage ? "Image" : "PDF")} · {formatBytes(file.size)}
                </span>
              </>
            ) : (
              notSet("")
            )}
          </SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Alt text" onEdit={() => goTo(1)}>
          <SummaryItem label="Alt text" wide>
            {notSet(alt)}
          </SummaryItem>
        </SummaryGroup>
      </WizardPanel>

      <WizardActions
        canBack={index > 0}
        onBack={back}
        onNext={next}
        isReview={isReview}
        submitLabel="Upload file"
        pendingLabel="Uploading…"
      />
    </form>
  );
}
