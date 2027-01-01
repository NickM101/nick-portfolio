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
  timeline: string;
  offClock: string;
  toolbox: string;
}

const STEPS: readonly WizardStep[] = [
  { id: "lede", title: "Lede", description: "The opening statement of the about section." },
  { id: "paragraphs", title: "Paragraphs", description: "The story paragraphs, separated by blank lines." },
  { id: "timeline", title: "How I got here", description: "The timeline and the personal notes in the Now card." },
  { id: "toolbox", title: "Toolbox", description: "Tools and technologies you work with." },
  { id: "review", title: "Review & save", description: "Check the details below, then save the about section." },
];

function timelineToText(about: About): string {
  return about.timeline.map((entry) => [entry.period, entry.title, entry.body].join(" | ")).join("\n");
}

function snapshotFromAbout(about: About): AboutSnapshot {
  return {
    lede: about.lede,
    paragraphs: about.paragraphs.join("\n\n"),
    timeline: timelineToText(about),
    offClock: about.offClock.join("\n"),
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
      timeline: read("timeline"),
      offClock: read("offClock"),
      toolbox: read("toolbox"),
    });
  }, [wizard.isReview, formRef]);

  const paragraphs = snapshot.paragraphs
    .split(/\r?\n[ \t]*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const timelineLines = snapshot.timeline
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const offClockLines = snapshot.offClock
    .split(/\r?\n/)
    .map((line) => line.trim())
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

      <WizardPanel stepId="timeline" active={wizard.index === 2}>
        <div className="space-y-4">
          <div>
            <label htmlFor="about-timeline" className={adminLabel}>
              How I got here
            </label>
            <textarea
              id="about-timeline"
              name="timeline"
              rows={9}
              defaultValue={timelineToText(about)}
              placeholder={"Early days | Rainmeter on Windows 7 | Making a computer do something useful.\nNow | AI on low-end laptops | Exploring useful AI on modest hardware."}
              className={adminTextarea}
            />
            <FieldError message={errors.timeline ?? errors["timeline.0.title"] ?? errors["timeline.0.period"]} />
            <p className="mt-1.5 text-xs text-muted">
              One step per line, in the format <span className="font-mono">Period | Title | Body</span>. Up to 20 steps.
            </p>
          </div>
          <div>
            <label htmlFor="about-offClock" className={adminLabel}>
              Off the clock
            </label>
            <textarea
              id="about-offClock"
              name="offClock"
              rows={4}
              defaultValue={about.offClock.join("\n")}
              placeholder={"Swimming\nVideo games\nPiano and R&B"}
              className={adminTextarea}
            />
            <FieldError message={errors.offClock ?? errors["offClock.0"]} />
            <p className="mt-1.5 text-xs text-muted">
              One note per line, shown in the Now card. Up to 12 notes.
            </p>
          </div>
        </div>
      </WizardPanel>

      <WizardPanel stepId="toolbox" active={wizard.index === 3}>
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
        <SummaryGroup title="How I got here" onEdit={() => wizard.goTo(2)}>
          <SummaryItem label="Timeline" wide>
            {timelineLines.length === 0 ? (
              notSet("")
            ) : (
              <div className="space-y-1">
                <p className="text-xs text-muted">
                  {timelineLines.length} {timelineLines.length === 1 ? "step" : "steps"}
                </p>
                <p>{truncate(timelineLines.join(" · "), 180)}</p>
              </div>
            )}
          </SummaryItem>
          <SummaryItem label="Off the clock" wide>
            {offClockLines.length === 0 ? notSet("") : offClockLines.join(" · ")}
          </SummaryItem>
        </SummaryGroup>
        <SummaryGroup title="Toolbox" onEdit={() => wizard.goTo(3)}>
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
