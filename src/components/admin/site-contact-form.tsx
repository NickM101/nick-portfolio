"use client";

import { useActionState, useEffect, useState, type ReactElement } from "react";
import { saveContactAction } from "@/app/admin/actions/site";
import { initialActionState, type ActionState } from "@/lib/forms";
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
import {
  FieldError,
  FormMessage,
  RequiredMark,
  RequiredNote,
  adminLabel,
  adminTextarea,
} from "./ui";

interface SiteContactFormProps {
  message: string;
}

const STEPS: readonly WizardStep[] = [
  { id: "message", title: "Contact message", description: "The short invitation shown next to the email button." },
  { id: "review", title: "Review & save", description: "Check the copy below, then save the contact section." },
];

export function SiteContactForm({ message }: SiteContactFormProps): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveContactAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const wizard = useWizardForm(STEPS);
  const { formRef, goTo } = wizard;
  const [snapshot, setSnapshot] = useState<string>(message);

  useEffect(() => {
    const keys = Object.keys(state.fieldErrors ?? {});
    if (keys.length === 0) return;
    const target = firstErrorStepIndex(formRef.current, state.fieldErrors, STEPS);
    if (target >= 0) goTo(target);
  }, [state.fieldErrors, formRef, goTo]);

  useEffect(() => {
    if (!wizard.isReview) return;
    const form = formRef.current;
    if (!form) return;
    const value = new FormData(form).get("contact");
    setSnapshot(typeof value === "string" ? value : "");
  }, [wizard.isReview, formRef]);

  return (
    <form ref={formRef} action={action} noValidate className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <RequiredNote />
      <WizardProgress steps={STEPS} current={wizard.index} onSelect={wizard.goTo} />
      {wizard.current && !wizard.isReview ? (
        <WizardStepHeader step={wizard.current} index={wizard.index} total={STEPS.length} />
      ) : null}

      <WizardPanel stepId="message" active={wizard.index === 0}>
        <div>
          <label htmlFor="contact-copy-message" className={adminLabel}>
            Short contact message
            <RequiredMark />
          </label>
          <textarea
            id="contact-copy-message"
            name="contact"
            rows={4}
            required
            maxLength={600}
            defaultValue={message}
            placeholder="A short invitation shown next to the email button."
            className={adminTextarea}
          />
          <FieldError message={errors.contact} />
          <p className="mt-1.5 text-xs text-muted">
            Appears in the contact section above the email address. Keep it to a sentence or two.
          </p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="review" active={wizard.isReview}>
        <header className="mb-1">
          <p className="label text-ember">
            Step {STEPS.length} of {STEPS.length}
          </p>
          <h2 className="display mt-1.5 text-2xl">Review &amp; save</h2>
          <p className="mt-1.5 text-sm text-muted">Check the copy below, then save the contact section.</p>
        </header>
        <SummaryGroup title="Contact message" onEdit={() => wizard.goTo(0)}>
          <SummaryItem label="Short contact message" wide>
            {notSet(snapshot)}
          </SummaryItem>
        </SummaryGroup>
      </WizardPanel>

      <WizardActions
        canBack={wizard.index > 0}
        onBack={wizard.back}
        onNext={wizard.next}
        isReview={wizard.isReview}
        submitLabel="Save contact copy"
        pendingLabel="Saving…"
      />
    </form>
  );
}
