"use client";

import { useActionState, useEffect, useState, type ReactElement } from "react";
import type { SceneLinks } from "@/content/types";
import { saveSceneAction } from "@/app/admin/actions/site";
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
import { FieldError, FormMessage, RequiredNote, adminInput, adminLabel } from "./ui";

interface SiteSceneFormProps {
  scene: SceneLinks;
}

interface SceneSnapshot {
  spotify: string;
  prints: string;
}

const STEPS: readonly WizardStep[] = [
  { id: "links", title: "Footer links", description: "External links behind the footer studio scene hotspots." },
  { id: "review", title: "Review & save", description: "Check the links below, then save the footer scene." },
];

export function SiteSceneForm({ scene }: SiteSceneFormProps): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveSceneAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const wizard = useWizardForm(STEPS);
  const { formRef, goTo } = wizard;
  const [snapshot, setSnapshot] = useState<SceneSnapshot>(() => ({
    spotify: scene.spotify ?? "",
    prints: scene.prints ?? "",
  }));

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
      spotify: read("spotify"),
      prints: read("prints"),
    });
  }, [wizard.isReview, formRef]);

  return (
    <form ref={formRef} action={action} noValidate className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <RequiredNote />
      <WizardProgress steps={STEPS} current={wizard.index} onSelect={wizard.goTo} />
      {wizard.current && !wizard.isReview ? (
        <WizardStepHeader step={wizard.current} index={wizard.index} total={STEPS.length} />
      ) : null}

      <WizardPanel stepId="links" active={wizard.index === 0}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="scene-spotify" className={adminLabel}>
              Spotify URL
            </label>
            <input
              id="scene-spotify"
              name="spotify"
              type="url"
              maxLength={500}
              pattern={"https?://[^\\s]+"}
              defaultValue={scene.spotify ?? ""}
              placeholder="https://open.spotify.com/…"
              className={adminInput}
            />
            <FieldError message={errors.spotify} />
          </div>
          <div>
            <label htmlFor="scene-prints" className={adminLabel}>
              Prints URL
            </label>
            <input
              id="scene-prints"
              name="prints"
              type="url"
              maxLength={500}
              pattern={"https?://[^\\s]+"}
              defaultValue={scene.prints ?? ""}
              placeholder="https://…"
              className={adminInput}
            />
            <FieldError message={errors.prints} />
          </div>
        </div>
        <p className="text-xs text-muted">
          Leave a field empty to show a “coming soon” card in the footer studio scene instead of a link. Only full
          http(s) URLs are accepted.
        </p>
      </WizardPanel>

      <WizardPanel stepId="review" active={wizard.isReview}>
        <header className="mb-1">
          <p className="label text-ember">
            Step {STEPS.length} of {STEPS.length}
          </p>
          <h2 className="display mt-1.5 text-2xl">Review &amp; save</h2>
          <p className="mt-1.5 text-sm text-muted">Check the links below, then save the footer scene.</p>
        </header>
        <SummaryGroup title="Footer links" onEdit={() => wizard.goTo(0)}>
          <SummaryItem label="Spotify URL" wide>
            {notSet(snapshot.spotify)}
          </SummaryItem>
          <SummaryItem label="Prints URL" wide>
            {notSet(snapshot.prints)}
          </SummaryItem>
        </SummaryGroup>
      </WizardPanel>

      <WizardActions
        canBack={wizard.index > 0}
        onBack={wizard.back}
        onNext={wizard.next}
        isReview={wizard.isReview}
        submitLabel="Save scene links"
        pendingLabel="Saving…"
      />
    </form>
  );
}
