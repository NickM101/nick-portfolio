"use client";

import {
  useCallback,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { SubmitButton } from "./submit-button";
import { adminButton, adminButtonGhost } from "./ui";

export interface WizardStep {
  id: string;
  title: string;
  description?: string;
}

type FieldControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function clearCustomValidity(control: FieldControl): void {
  control.setCustomValidity("");
}

/**
 * Validates the visible controls inside one wizard step.
 * Uses native constraints (required, type=url, pattern, minLength) plus a
 * trimmed required check, then focuses/reports the first invalid control.
 */
export function validateStepFields(step: HTMLElement | null): boolean {
  if (!step) return true;

  const controls = Array.from(
    step.querySelectorAll<FieldControl>(
      'input:not([type="hidden"]):not([type="button"]):not([type="submit"]):not([disabled]), textarea:not([disabled]), select:not([disabled])',
    ),
  );

  for (const control of controls) {
    if (control instanceof HTMLInputElement && (control.type === "checkbox" || control.type === "radio")) {
      if (control.required && !control.checked) {
        control.focus();
        control.reportValidity();
        return false;
      }
      continue;
    }

    clearCustomValidity(control);
    const required = control.required || control.getAttribute("aria-required") === "true";

    if (required && control.value.trim() === "") {
      control.setCustomValidity(control.dataset.requiredMessage || "This field is required.");
      control.addEventListener("input", () => clearCustomValidity(control), { once: true });
      control.focus();
      control.reportValidity();
      return false;
    }

    if (!control.checkValidity()) {
      control.addEventListener("input", () => clearCustomValidity(control), { once: true });
      control.focus();
      control.reportValidity();
      return false;
    }
  }

  return true;
}

/** Returns the index of the first wizard step that contains a field with a server error. */
export function firstErrorStepIndex(
  form: HTMLFormElement | null,
  errors: Record<string, string> | undefined,
  steps: readonly WizardStep[],
): number {
  const keys = Object.keys(errors ?? {});
  if (!form || keys.length === 0) return -1;

  for (let index = 0; index < steps.length - 1; index += 1) {
    const section = form.querySelector<HTMLElement>(`[data-wizard-step="${steps[index]!.id}"]`);
    if (!section) continue;
    const controls = Array.from(section.querySelectorAll<HTMLElement>("[name]"));
    const hasError = controls.some((control) => {
      const name = control.getAttribute("name");
      if (!name) return false;
      return keys.some((key) => key === name || key.startsWith(`${name}.`));
    });
    if (hasError) return index;
  }

  return -1;
}

export function useWizardForm(steps: readonly WizardStep[]) {
  const [index, setIndex] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const last = Math.max(steps.length - 1, 0);
  const safeIndex = Math.min(index, last);

  const goTo = useCallback(
    (target: number) => {
      setIndex(Math.max(0, Math.min(target, last)));
    },
    [last],
  );

  const back = useCallback(() => {
    setIndex((value) => Math.max(0, Math.min(value, last) - 1));
  }, [last]);

  const next = useCallback(() => {
    const active = steps[Math.min(index, last)];
    const panel = active
      ? formRef.current?.querySelector<HTMLElement>(`[data-wizard-step="${active.id}"]`) ?? null
      : null;
    if (!validateStepFields(panel)) return;
    setIndex((value) => Math.min(value + 1, last));
  }, [index, last, steps]);

  return {
    index: safeIndex,
    last,
    isReview: safeIndex === last,
    current: steps[safeIndex],
    steps,
    goTo,
    back,
    next,
    formRef,
  };
}

export function WizardProgress({
  steps,
  current,
  onSelect,
  compact = false,
}: {
  steps: readonly WizardStep[];
  current: number;
  onSelect?: (index: number) => void;
  /** Compact horizontal pill stepper for tight header rows. */
  compact?: boolean;
}): ReactElement {
  const currentStep = steps[current];
  if (compact) {
    return (
      <nav aria-label="Form progress">
        <ol className="flex items-center gap-1">
          {steps.map((step, index) => {
            const done = index < current;
            const active = index === current;
            const className = `inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border text-xs font-semibold transition ${
              active
                ? "border-ink bg-ink text-paper"
                : done
                  ? "border-ember/30 bg-ember/10 text-ember hover:border-ember/60"
                  : "border-line bg-paper text-muted hover:border-ink/30 hover:text-ink"
            }`;
            const content = done ? <Check size={12} aria-hidden /> : index + 1;
            return (
              <li key={step.id} className="min-w-0 flex-1">
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => onSelect(index)}
                    aria-current={active ? "step" : undefined}
                    aria-label={`Step ${index + 1} of ${steps.length}: ${step.title}`}
                    title={`${index + 1}. ${step.title}`}
                    className={`${className} w-full`}
                  >
                    {content}
                  </button>
                ) : (
                  <span
                    aria-current={active ? "step" : undefined}
                    aria-label={`Step ${index + 1} of ${steps.length}: ${step.title}`}
                    title={`${index + 1}. ${step.title}`}
                    className={`${className} w-full`}
                  >
                    {content}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }
  return (
    <nav aria-label="Form progress" className="flex items-center gap-3">
      <ol className="flex flex-1 items-center gap-1">
        {steps.map((step, index) => {
          const done = index < current;
          const active = index === current;
          const marker =
            done && onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-label={`Go back to step ${index + 1}: ${step.title}`}
                title={step.title}
                className="grid size-7 shrink-0 place-items-center rounded-full border border-ember/40 bg-ember/10 text-ember transition hover:bg-ember hover:text-paper"
              >
                <Check size={13} aria-hidden />
              </button>
            ) : (
              <span
                aria-current={active ? "step" : undefined}
                aria-label={`Step ${index + 1}: ${step.title}`}
                title={step.title}
                className={`grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper text-muted"
                }`}
              >
                {done ? <Check size={13} aria-hidden /> : index + 1}
              </span>
            );
          return (
            <li key={step.id} className={`flex items-center gap-1 ${index === steps.length - 1 ? "" : "flex-1"}`}>
              {marker}
              {index < steps.length - 1 ? (
                <span aria-hidden className={`h-px flex-1 ${done ? "bg-ember/40" : "bg-line"}`} />
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="label shrink-0 text-muted">
        Step {current + 1} / {steps.length}
        {currentStep ? <span className="hidden normal-case tracking-normal xl:inline"> · {currentStep.title}</span> : null}
      </p>
    </nav>
  );
}

export function WizardStepHeader({
  step,
  index,
  total,
}: {
  step: WizardStep;
  index: number;
  total: number;
}): ReactElement {
  return (
    <header className="mb-4">
      <p className="label text-ember">
        Step {index + 1} of {total}
      </p>
      <h2 className="display mt-1.5 text-2xl">{step.title}</h2>
      {step.description ? <p className="mt-1.5 text-sm text-muted">{step.description}</p> : null}
    </header>
  );
}

export function WizardPanel({
  stepId,
  active,
  children,
}: {
  stepId: string;
  active: boolean;
  children: ReactNode;
}): ReactElement {
  return (
    <section data-wizard-step={stepId} hidden={!active} className="space-y-2.5">
      {children}
    </section>
  );
}

export function WizardActions({
  canBack,
  onBack,
  onNext,
  isReview,
  submitLabel,
  pendingLabel,
}: {
  canBack: boolean;
  onBack: () => void;
  onNext: () => void;
  isReview: boolean;
  submitLabel: string;
  pendingLabel: string;
}): ReactElement {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
      <div>
        {canBack ? (
          <button type="button" onClick={onBack} className={adminButtonGhost}>
            <ArrowLeft size={15} aria-hidden /> Back
          </button>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        {isReview ? (
          <SubmitButton className={adminButton} pendingLabel={pendingLabel}>
            {submitLabel}
          </SubmitButton>
        ) : (
          <button type="button" onClick={onNext} className={adminButton}>
            Continue <ArrowRight size={15} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

export function notSet(value: string | null | undefined): ReactNode {
  if (!value || value.trim() === "") return <span className="text-muted">Not set</span>;
  return value;
}

export function truncate(value: string, max = 180): string {
  const trimmed = value.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max).trimEnd()}…`;
}

export function wordCount(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function SummaryGroup({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit?: () => void;
  children: ReactNode;
}): ReactElement {
  return (
    <section className="rounded-lg border border-line bg-paper/50 p-1.5">
      <div className="mb-0.5 flex items-center justify-between gap-3">
        <h3 className="label text-ember">{title}</h3>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="text-xs font-medium text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember"
          >
            Edit
          </button>
        ) : null}
      </div>
      <dl className="flex flex-wrap gap-x-4 gap-y-0.5">{children}</dl>
    </section>
  );
}

export function SummaryItem({
  label,
  wide = false,
  children,
}: {
  label: string;
  wide?: boolean;
  children: ReactNode;
}): ReactElement {
  return (
    <div className={wide ? "min-w-0 max-w-full text-xs leading-4" : "min-w-0 max-w-full text-xs leading-4"}>
      <dt className="label inline text-muted">{label}: </dt>
      <dd className="inline text-xs break-words whitespace-pre-line text-ink">{children}</dd>
    </div>
  );
}
