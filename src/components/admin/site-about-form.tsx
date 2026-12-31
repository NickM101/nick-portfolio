"use client";

import { useActionState, useEffect, useState, type ReactElement } from "react";
import type { About } from "@/content/types";
import { saveAboutAction } from "@/app/admin/actions/site";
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
  truncate,
  useWizardForm,
  type WizardStep,
} from "./wizard";
import {
  FieldError,
  FormMessage,
  RequiredMark,
  RequiredNote,
  adminInput,
  adminLabel,
  adminTextarea,
} from "./ui";

interface SiteAboutFormProps {
  about: About;
}

interface AboutSnapshot {
  lede: string;
  paragraphs: string;
  toolbox: string;
}

const STEPS: readonly WizardStep[] = [
  { id: "lede", title: "Lede", description: "The opening statement of the about section." },
  { id: "paragraphs", title: "Paragraphs", description: "The story paragraphs, separated by blank lines." },
  { id: "toolbox", title: "Toolbox", description: "Tools and technologies you work with." },
  { id: "review", title: "Review & save", description: "Check the details below, then save the about section." },
];

function snapshotFromAbout(about: About): AboutSnapshot {
  return {
    lede: about.lede,
    paragraphs: about.paragraphs.join("\n\n"),
    toolbox: about.toolbox.join(", "),
  };
}

export function SiteAboutForm({ about }: SiteAboutFormProps): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveAboutAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const paragraphError = errors.paragraphs ?? errors["paragraphs.0"];
  const wizard = useWizardForm(STEPS);
  const { formRef, goTo } = wizard;
  const [snapshot, setSnapshot] = useState<AboutSnapshot>(() => snapshotFromAbout(about));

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
    const data = new FormData(form);
    const read = (key: string): string => {
      const value = data.get(key);
      return typeof value === "string" ? value : "";
    };
    setSnapshot({
      lede: read("lede"),
      paragraphs: read("paragraphs"),
      toolbox: read("toolbox"),
    });
  }, [wizard.isReview, formRef]);

  const paragraphs = snapshot.paragraphs
    .split(/\r?\n[ \t]*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <form ref={formRef} action={action} noValidate className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <RequiredNote />
      <WizardProgress steps={STEPS} current={wizard.index} onSelect={wizard.goTo} />
      {wizard.current && !wizard.isReview ? (
        <WizardStepHeader step={wizard.current} index={wizard.index} total={STEPS.length} />
      ) : null}

      <WizardPanel stepId="lede" active={wizard.index === 0}>
        <div>
          <label htmlFor="about-lede" className={adminLabel}>
            Lede
            <RequiredMark />
          </label>
          <textarea
            id="about-lede"
            name="lede"
            rows={3}
            required
            maxLength={600}
            defaultValue={about.lede}
            placeholder="The opening statement of the about section."
            className={adminTextarea}
          />
          <FieldError message={errors.lede ?? errors["lede.0"]} />
        </div>
      </WizardPanel>

      <WizardPanel stepId="paragraphs" active={wizard.index === 1}>
        <div>
          <label htmlFor="about-paragraphs" className={adminLabel}>
            Paragraphs
            <RequiredMark />
          </label>
          <textarea
            id="about-paragraphs"
            name="paragraphs"
            rows={8}
            required
            defaultValue={about.paragraphs.join("\n\n")}
            placeholder={"First paragraph…\n\nSecond paragraph…"}
            className={adminTextarea}
          />
          <FieldError message={paragraphError} />
          <p className="mt-1.5 text-xs text-muted">
            Separate paragraphs with a blank line. Up to 12 paragraphs.
          </p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="toolbox" active={wizard.index === 2}>
        <div>
          <label htmlFor="about-toolbox" className={adminLabel}>
            Toolbox
          </label>
          <input
            id="about-toolbox"
            name="toolbox"
            type="text"
            defaultValue={about.toolbox.join(", ")}
            placeholder="TypeScript, Python, PostgreSQL, Docker"
            className={adminInput}
          />
          <FieldError message={errors.toolbox ?? errors["toolbox.0"]} />
          <p className="mt-1.5 text-xs text-muted">Comma-separated list of tools and technologies.</p>
        </div>
      </WizardPanel>

      <WizardPanel stepId="review" active={wizard.isReview}>
        <header className="mb-1">
          <p className="label text-ember">
            Step {STEPS.length} of {STEPS.length}
          </p>
          <h2 className="display mt-1.5 text-2xl">Review &amp; save</h2>
          <p className="mt-1.5 text-sm text-muted">Check the details below, then save the about section.</p>
        </header>
        <SummaryGroup title="Lede" onEdit={() => wizard.goTo(0)}>
          <SummaryItem label="Lede" wide>
            {notSet(truncate(snapshot.lede, 240))}
          </SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Paragraphs" onEdit={() => wizard.goTo(1)}>
          <SummaryItem label="Paragraphs" wide>
            {paragraphs.length === 0 ? (
              notSet("")
            ) : (
              <div className="space-y-1">
                <p className="text-xs text-muted">
                  {paragraphs.length} {paragraphs.length === 1 ? "paragraph" : "paragraphs"}
                </p>
                <p>{truncate(paragraphs.join("\n\n"), 180)}</p>
              </div>
            )}
          </SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Toolbox" onEdit={() => wizard.goTo(2)}>
          <SummaryItem label="Toolbox" wide>
            {notSet(snapshot.toolbox)}
          </SummaryItem>
        </SummaryGroup>
      </WizardPanel>

      <WizardActions
        canBack={wizard.index > 0}
        onBack={wizard.back}
        onNext={wizard.next}
        isReview={wizard.isReview}
        submitLabel="Save about section"
        pendingLabel="Saving…"
      />
    </form>
  );
}
