"use client";

import { useActionState, useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { DisciplineGroup, DisciplineGroupId, DisciplineIcon } from "@/content/types";
import { saveGroupsAction } from "@/app/admin/actions/site";
import { initialActionState, splitList, type ActionState } from "@/lib/forms";
import {
  FieldError,
  FormMessage,
  RequiredMark,
  RequiredNote,
  adminButtonGhost,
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

const GROUP_IDS: readonly DisciplineGroupId[] = ["digital", "systems"];
const MAX_DISCIPLINES = 4;

const GROUP_LABELS: Record<DisciplineGroupId, string> = {
  digital: "Digital",
  systems: "Systems",
};

const ICON_OPTIONS: ReadonlyArray<{ value: DisciplineIcon; label: string }> = [
  { value: "code", label: "Code" },
  { value: "brain", label: "Brain / AI" },
  { value: "cpu", label: "CPU / hardware" },
  { value: "workflow", label: "Workflow" },
];

interface DisciplineDraft {
  /** Existing id, or "" for a discipline that has not been saved yet. */
  id: string;
  title: string;
  summary: string;
  icon: DisciplineIcon;
  /** Comma-separated in the input; split into an array when the form is submitted. */
  focusText: string;
}

interface GroupDraft {
  id: DisciplineGroupId;
  heroTitle: string;
  title: string;
  summary: string;
  portraitSrc: string;
  portraitAlt: string;
  disciplines: DisciplineDraft[];
}

function blankDiscipline(): DisciplineDraft {
  return { id: "", title: "", summary: "", icon: "code", focusText: "" };
}

function toDrafts(groups: readonly DisciplineGroup[]): GroupDraft[] {
  return GROUP_IDS.map((id, index) => {
    const group = groups.find((item) => item.id === id) ?? groups[index];
    if (!group) {
      return {
        id,
        heroTitle: id === "digital" ? "Digital" : "Systems",
        title: "",
        summary: "",
        portraitSrc: "",
        portraitAlt: "",
        disciplines: [blankDiscipline()],
      };
    }
    return {
      id,
      heroTitle: group.heroTitle,
      title: group.title,
      summary: group.summary,
      portraitSrc: group.portrait?.src ?? "",
      portraitAlt: group.portrait?.alt ?? "",
      disciplines: group.disciplines.map((discipline) => ({
        id: discipline.id,
        title: discipline.title,
        summary: discipline.summary,
        icon: discipline.icon,
        focusText: discipline.focus.join(", "),
      })),
    };
  });
}

function serialize(groups: GroupDraft[]): string {
  return JSON.stringify({
    groups: groups.map((group) => ({
      heroTitle: group.heroTitle,
      title: group.title,
      summary: group.summary,
      portraitSrc: group.portraitSrc,
      portraitAlt: group.portraitAlt,
      disciplines: group.disciplines.map((discipline) => ({
        id: discipline.id,
        title: discipline.title,
        summary: discipline.summary,
        icon: discipline.icon,
        focus: splitList(discipline.focusText),
      })),
    })),
  });
}

function iconLabel(icon: DisciplineIcon): string {
  return ICON_OPTIONS.find((option) => option.value === icon)?.label ?? icon;
}

interface SiteGroupsFormProps {
  groups: readonly DisciplineGroup[];
}

export function SiteGroupsForm({ groups }: SiteGroupsFormProps): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveGroupsAction, initialActionState);
  const errors = state.fieldErrors ?? {};
  const [drafts, setDrafts] = useState<GroupDraft[]>(() => toDrafts(groups));

  const steps = useMemo<WizardStep[]>(() => {
    const list: WizardStep[] = [];
    for (const group of drafts) {
      const label = GROUP_LABELS[group.id];
      list.push({
        id: `group-${group.id}-overview`,
        title: `${label} overview`,
        description: "Hero word, group title, summary and optional portrait.",
      });
      group.disciplines.forEach((discipline, disciplineIndex) => {
        const disciplineTitle = discipline.title.trim() || `Discipline ${disciplineIndex + 1}`;
        list.push({
          id: `group-${group.id}-discipline-${disciplineIndex}`,
          title: `${label} · ${disciplineTitle}`,
          description: "Discipline title, icon, summary and focus areas.",
        });
      });
    }
    list.push({
      id: "review",
      title: "Review & save",
      description: "Check both groups before saving.",
    });
    return list;
  }, [drafts]);

  const { index, isReview, goTo, back, next, formRef } = useWizardForm(steps);

  // A discipline may be removed while its step is active; clamp back to a valid step.
  useEffect(() => {
    if (index > steps.length - 1) {
      goTo(steps.length - 1);
    }
  }, [index, steps.length, goTo]);

  // Jump to the step that owns the first server-side field error.
  const handledErrorsRef = useRef<Record<string, string> | undefined>(undefined);
  useEffect(() => {
    if (!state.fieldErrors || state.fieldErrors === handledErrorsRef.current) return;
    handledErrorsRef.current = state.fieldErrors;

    const findStep = (stepId: string): number => steps.findIndex((step) => step.id === stepId);
    const keys = Object.keys(state.fieldErrors);
    let target = -1;

    for (const key of keys) {
      const disciplineMatch = /^groups\.(\d+)\.disciplines\.(\d+)/.exec(key);
      if (disciplineMatch) {
        const groupIndex = Number(disciplineMatch[1]);
        const disciplineIndex = Number(disciplineMatch[2]);
        const group = drafts[groupIndex];
        if (group) {
          const stepIndex = findStep(`group-${group.id}-discipline-${disciplineIndex}`);
          if (stepIndex >= 0) {
            target = stepIndex;
            break;
          }
        }
      }

      const disciplineListMatch = /^groups\.(\d+)\.disciplines$/.exec(key);
      if (disciplineListMatch) {
        const group = drafts[Number(disciplineListMatch[1])];
        if (group) {
          const stepIndex = findStep(`group-${group.id}-overview`);
          if (stepIndex >= 0) {
            target = stepIndex;
            break;
          }
        }
      }

      const groupMatch = /^groups\.(\d+)/.exec(key);
      if (groupMatch) {
        const group = drafts[Number(groupMatch[1])];
        if (group) {
          const stepIndex = findStep(`group-${group.id}-overview`);
          if (stepIndex >= 0) {
            target = stepIndex;
            break;
          }
        }
      }
    }

    if (target < 0) {
      target = firstErrorStepIndex(formRef.current, state.fieldErrors, steps);
    }
    goTo(target >= 0 ? target : 0);
  }, [state.fieldErrors, drafts, steps, formRef, goTo]);

  const updateGroup = (groupIndex: number, patch: Partial<GroupDraft>): void => {
    setDrafts((current) =>
      current.map((group, index) => (index === groupIndex ? { ...group, ...patch } : group)),
    );
  };

  const updateDiscipline = (
    groupIndex: number,
    disciplineIndex: number,
    patch: Partial<DisciplineDraft>,
  ): void => {
    setDrafts((current) =>
      current.map((group, index) =>
        index === groupIndex
          ? {
              ...group,
              disciplines: group.disciplines.map((discipline, dIndex) =>
                dIndex === disciplineIndex ? { ...discipline, ...patch } : discipline,
              ),
            }
          : group,
      ),
    );
  };

  const addDiscipline = (groupIndex: number): void => {
    setDrafts((current) =>
      current.map((group, index) =>
        index === groupIndex && group.disciplines.length < MAX_DISCIPLINES
          ? { ...group, disciplines: [...group.disciplines, blankDiscipline()] }
          : group,
      ),
    );
  };

  const removeDiscipline = (groupIndex: number, disciplineIndex: number): void => {
    setDrafts((current) =>
      current.map((group, index) =>
        index === groupIndex && group.disciplines.length > 1
          ? { ...group, disciplines: group.disciplines.filter((_, dIndex) => dIndex !== disciplineIndex) }
          : group,
      ),
    );
  };

  const currentStep = steps[index];
  const goToStepId = (stepId: string): void => {
    const target = steps.findIndex((step) => step.id === stepId);
    if (target >= 0) goTo(target);
  };

  return (
    <form ref={formRef} action={action} noValidate className="space-y-4">
      <FormMessage error={state.error} success={state.success} />
      <input type="hidden" name="groups" value={serialize(drafts)} />
      <RequiredNote />
      <WizardProgress steps={steps} current={index} onSelect={goTo} />
      {!isReview && currentStep ? (
        <WizardStepHeader step={currentStep} index={index} total={steps.length} />
      ) : null}

      {drafts.map((group, groupIndex) => {
        const prefix = `groups.${groupIndex}`;
        const overviewId = `group-${group.id}-overview`;
        return (
          <WizardPanel
            key={`${group.id}-overview`}
            stepId={overviewId}
            active={currentStep?.id === overviewId}
          >
            <div className="grid gap-4 sm:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)]">
              <div>
                <label htmlFor={`${prefix}-heroTitle`} className={adminLabel}>
                  Hero word
                  <RequiredMark />
                </label>
                <input
                  id={`${prefix}-heroTitle`}
                  type="text"
                  required
                  maxLength={40}
                  value={group.heroTitle}
                  onChange={(event) => updateGroup(groupIndex, { heroTitle: event.target.value })}
                  placeholder={group.id === "digital" ? "Digital" : "Systems"}
                  className={adminInput}
                />
                <FieldError message={errors[`${prefix}.heroTitle`]} />
                <p className="mt-1.5 text-xs text-muted">The large word shown in the hero for this side.</p>
              </div>
              <div>
                <label htmlFor={`${prefix}-title`} className={adminLabel}>
                  Group title
                  <RequiredMark />
                </label>
                <input
                  id={`${prefix}-title`}
                  type="text"
                  required
                  maxLength={80}
                  value={group.title}
                  onChange={(event) => updateGroup(groupIndex, { title: event.target.value })}
                  placeholder={group.id === "digital" ? "Digital Engineering" : "Systems & Technology"}
                  className={adminInput}
                />
                <FieldError message={errors[`${prefix}.title`]} />
              </div>
            </div>

            <div>
              <label htmlFor={`${prefix}-summary`} className={adminLabel}>
                Summary
              </label>
              <textarea
                id={`${prefix}-summary`}
                rows={2}
                maxLength={400}
                value={group.summary}
                onChange={(event) => updateGroup(groupIndex, { summary: event.target.value })}
                placeholder="One sentence describing this half of the practice."
                className={adminTextarea}
              />
              <FieldError message={errors[`${prefix}.summary`]} />
            </div>

            <div className="grid gap-4 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div>
                <label htmlFor={`${prefix}-portraitSrc`} className={adminLabel}>
                  Portrait URL
                </label>
                <input
                  id={`${prefix}-portraitSrc`}
                  type="text"
                  maxLength={500}
                  value={group.portraitSrc}
                  onChange={(event) => updateGroup(groupIndex, { portraitSrc: event.target.value })}
                  placeholder="/media/… or https://…"
                  className={adminInput}
                />
                <FieldError message={errors[`${prefix}.portraitSrc`]} />
                <p className="mt-1.5 text-xs text-muted">
                  Upload images in Media, then paste the URL here. Leave empty to use the main portrait.
                </p>
              </div>
              <div>
                <label htmlFor={`${prefix}-portraitAlt`} className={adminLabel}>
                  Portrait alt text
                </label>
                <input
                  id={`${prefix}-portraitAlt`}
                  type="text"
                  maxLength={240}
                  value={group.portraitAlt}
                  onChange={(event) => updateGroup(groupIndex, { portraitAlt: event.target.value })}
                  placeholder="Describe the image"
                  className={adminInput}
                />
                <FieldError message={errors[`${prefix}.portraitAlt`]} />
              </div>
            </div>

            <div className="border-t border-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="label text-ember">Disciplines</h4>
                  <p className="mt-1 text-xs text-muted">
                    {group.disciplines.length} of {MAX_DISCIPLINES} used. New disciplines get an id from their
                    title.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addDiscipline(groupIndex)}
                  disabled={group.disciplines.length >= MAX_DISCIPLINES}
                  className={`${adminButtonGhost} min-h-9 px-3.5 py-1.5 text-xs`}
                >
                  <Plus size={13} aria-hidden /> Add discipline
                </button>
              </div>
              <FieldError message={errors[`${prefix}.disciplines`]} />
            </div>
          </WizardPanel>
        );
      })}

      {drafts.map((group, groupIndex) => {
        const prefix = `groups.${groupIndex}`;
        return group.disciplines.map((discipline, disciplineIndex) => {
          const dPrefix = `${prefix}.disciplines.${disciplineIndex}`;
          const stepId = `group-${group.id}-discipline-${disciplineIndex}`;
          return (
            <WizardPanel key={stepId} stepId={stepId} active={currentStep?.id === stepId}>
              <div className="flex items-center justify-between gap-3">
                <span className="label text-muted">
                  Discipline {disciplineIndex + 1}
                  {discipline.id ? ` · ${discipline.id}` : " · new"}
                </span>
                <button
                  type="button"
                  onClick={() => removeDiscipline(groupIndex, disciplineIndex)}
                  disabled={group.disciplines.length <= 1}
                  className={`${adminButtonGhost} min-h-8 px-3 py-1 text-xs text-muted hover:border-ember/40 hover:text-ember`}
                  aria-label={`Remove discipline ${disciplineIndex + 1} from ${group.title || group.id}`}
                >
                  <Trash2 size={12} aria-hidden /> Remove
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <div>
                  <label htmlFor={`${dPrefix}-title`} className={adminLabel}>
                    Title
                    <RequiredMark />
                  </label>
                  <input
                    id={`${dPrefix}-title`}
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={discipline.title}
                    onChange={(event) =>
                      updateDiscipline(groupIndex, disciplineIndex, { title: event.target.value })
                    }
                    placeholder="e.g. Software Engineering"
                    className={adminInput}
                  />
                  <FieldError message={errors[`${dPrefix}.title`]} />
                </div>
                <div>
                  <label htmlFor={`${dPrefix}-icon`} className={adminLabel}>
                    Icon
                  </label>
                  <select
                    id={`${dPrefix}-icon`}
                    value={discipline.icon}
                    onChange={(event) =>
                      updateDiscipline(groupIndex, disciplineIndex, {
                        icon: event.target.value as DisciplineIcon,
                      })
                    }
                    className={adminInput}
                  >
                    {ICON_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors[`${dPrefix}.icon`]} />
                </div>
              </div>

              <div>
                <label htmlFor={`${dPrefix}-summary`} className={adminLabel}>
                  Summary
                </label>
                <textarea
                  id={`${dPrefix}-summary`}
                  rows={3}
                  maxLength={600}
                  value={discipline.summary}
                  onChange={(event) =>
                    updateDiscipline(groupIndex, disciplineIndex, { summary: event.target.value })
                  }
                  placeholder="What this discipline covers, in a sentence or two."
                  className={adminTextarea}
                />
                <FieldError message={errors[`${dPrefix}.summary`]} />
              </div>

              <div>
                <label htmlFor={`${dPrefix}-focus`} className={adminLabel}>
                  Focus areas
                </label>
                <input
                  id={`${dPrefix}-focus`}
                  type="text"
                  value={discipline.focusText}
                  onChange={(event) =>
                    updateDiscipline(groupIndex, disciplineIndex, { focusText: event.target.value })
                  }
                  placeholder="Applications, API design, Data systems"
                  className={adminInput}
                />
                <FieldError message={errors[`${dPrefix}.focus`] ?? errors[`${dPrefix}.focus.0`]} />
                <p className="mt-1.5 text-xs text-muted">Comma-separated, up to 12 focus areas.</p>
              </div>
            </WizardPanel>
          );
        });
      })}

      <WizardPanel stepId="review" active={isReview}>
        <header>
          <h2 className="display text-xl">Review &amp; save</h2>
        </header>

        <div className="grid gap-2 xl:grid-cols-2 [&_dl]:xl:grid-cols-2">
          {drafts.map((group) => {
            const label = GROUP_LABELS[group.id];
            return (
              <SummaryGroup
                key={`${group.id}-summary`}
                title={`${label} group`}
                onEdit={() => goToStepId(`group-${group.id}-overview`)}
              >
                <SummaryItem label="Hero word">{notSet(group.heroTitle)}</SummaryItem>
                <SummaryItem label="Group title">{notSet(group.title)}</SummaryItem>
                <SummaryItem label="Summary" wide>
                  {notSet(group.summary)}
                </SummaryItem>
                <SummaryItem label="Portrait URL">{notSet(group.portraitSrc)}</SummaryItem>
                <SummaryItem label="Portrait alt">{notSet(group.portraitAlt)}</SummaryItem>
                <SummaryItem label="Disciplines">
                  {group.disciplines.length} of {MAX_DISCIPLINES}
                </SummaryItem>
              </SummaryGroup>
            );
          })}

          {drafts.map((group) => {
            const label = GROUP_LABELS[group.id];
            if (group.disciplines.length === 0) {
              return (
                <SummaryGroup key={`${group.id}-empty`} title={`${label} disciplines`}>
                  <SummaryItem label="Disciplines" wide>
                    {notSet("")}
                  </SummaryItem>
                </SummaryGroup>
              );
            }
            return group.disciplines.map((discipline, disciplineIndex) => (
              <SummaryGroup
                key={`${group.id}-discipline-${disciplineIndex}`}
                title={`${label} · ${discipline.title.trim() || "Untitled discipline"}`}
                onEdit={() => goToStepId(`group-${group.id}-discipline-${disciplineIndex}`)}
              >
                <SummaryItem label="Title">{notSet(discipline.title)}</SummaryItem>
                <SummaryItem label="Icon">{iconLabel(discipline.icon)}</SummaryItem>
                <SummaryItem label="Summary" wide>
                  {notSet(truncate(discipline.summary, 180))}
                </SummaryItem>
                <SummaryItem label="Focus areas" wide>
                  {notSet(splitList(discipline.focusText).join(", "))}
                </SummaryItem>
              </SummaryGroup>
            ));
          })}
        </div>
      </WizardPanel>

      <WizardActions
        canBack={index > 0}
        onBack={back}
        onNext={next}
        isReview={isReview}
        submitLabel="Save expertise groups"
        pendingLabel="Saving…"
      />
    </form>
  );
}
