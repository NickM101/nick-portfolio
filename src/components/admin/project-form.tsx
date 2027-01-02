"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import Link from "next/link";
import { ArrowUpRight, Trash2 } from "lucide-react";
import type { ContentStatus, DisciplineGroupId, Project, ProjectArt } from "@/content/types";
import { initialActionState, type ActionState } from "@/lib/forms";
import { slugify } from "@/lib/validation";
import { deleteProjectAction, saveProjectAction } from "@/app/admin/actions/projects";
import { MediaUploader } from "./media-uploader";
import { MarkdownEditor } from "./markdown-editor";
import { SubmitButton } from "./submit-button";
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
  wordCount,
  type WizardStep,
} from "./wizard";
import {
  FieldError,
  FormMessage,
  RequiredMark,
  RequiredNote,
  adminButtonDanger,
  adminButtonGhost,
  adminCard,
  adminInput,
  adminLabel,
  adminTextarea,
} from "./ui";

function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function firstError(errors: Record<string, string> | undefined, key: string): string | undefined {
  if (!errors) return undefined;
  if (errors[key]) return errors[key];
  const prefix = `${key}.`;
  const match = Object.keys(errors).find((candidate) => candidate.startsWith(prefix));
  return match ? errors[match] : undefined;
}

function pairsToText(pairs: readonly { label: string; value: string }[] | undefined): string {
  return (pairs ?? []).map((pair) => `${pair.label}: ${pair.value}`).join("\n");
}

const PAIRS_HINT = "One per line, e.g. Role: Lead engineer";

function artLabel(art: ProjectArt): string {
  if (art === "network") return "Network";
  if (art === "device") return "Device";
  return "Dashboard";
}

export function ProjectForm({ project, saved = false }: { project?: Project | null; saved?: boolean }): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveProjectAction, initialActionState);

  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [category, setCategory] = useState(project?.category ?? "");
  const [group, setGroup] = useState<DisciplineGroupId>(project?.group ?? "digital");
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [body, setBody] = useState(project?.body ?? "");
  const [tags, setTags] = useState(project?.tags.join(", ") ?? "");
  const [art, setArt] = useState<ProjectArt>(project?.art ?? "dashboard");
  const [status, setStatus] = useState<ContentStatus>(project?.status ?? "draft");
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [sortOrder, setSortOrder] = useState(String(project?.sortOrder ?? 0));
  const [role, setRole] = useState(project?.role ?? "");
  const [timeline, setTimeline] = useState(project?.timeline ?? "");
  const [team, setTeam] = useState(project?.team ?? "");
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl ?? "");
  const [repoUrl, setRepoUrl] = useState(project?.repoUrl ?? "");
  const [facts, setFacts] = useState(pairsToText(project?.facts));
  const [outline, setOutline] = useState(pairsToText(project?.outline));
  const [systemPath, setSystemPath] = useState(pairsToText(project?.systemPath));
  const [engineeringNotes, setEngineeringNotes] = useState(pairsToText(project?.engineeringNotes));
  const [isPlaceholder, setIsPlaceholder] = useState(project?.isPlaceholder ?? false);
  const [publishedAt, setPublishedAt] = useState(toDatetimeLocal(project?.publishedAt));
  const [seoTitle, setSeoTitle] = useState(project?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(project?.seoDescription ?? "");
  const [coverUrl, setCoverUrl] = useState(project?.coverUrl ?? "");
  const [coverAlt, setCoverAlt] = useState(project?.coverAlt ?? "");

  const isEdit = Boolean(project);
  const steps = useMemo<WizardStep[]>(
    () => [
      { id: "basics", title: "Basics" },
      { id: "summary", title: "Summary & tags" },
      { id: "body", title: "Case study body" },
      { id: "details", title: "Project details" },
      { id: "structure", title: "Story structure" },
      { id: "media", title: "Media" },
      { id: "publishing", title: "Publishing" },
      { id: "seo", title: "SEO" },
      { id: "review", title: isEdit ? "Review & save" : "Review & create" },
    ],
    [isEdit],
  );
  const wizard = useWizardForm(steps);
  const { formRef, goTo, isReview } = wizard;

  const errors = state.fieldErrors;
  const successMessage = state.error ? undefined : saved ? "Saved." : state.success;

  useEffect(() => {
    const index = firstErrorStepIndex(formRef.current, state.fieldErrors, steps);
    if (index >= 0) goTo(index);
  }, [state, formRef, goTo, steps]);

  useEffect(() => {
    if (!isReview) return;
    const form = formRef.current;
    if (!form) return;
    const urlField = form.querySelector<HTMLInputElement>('input[name="coverUrl"]');
    const altField = form.querySelector<HTMLInputElement>('input[name="coverAlt"]');
    setCoverUrl(urlField?.value ?? "");
    setCoverAlt(altField?.value ?? "");
  }, [isReview, formRef]);

  const onTitleChange = (value: string): void => {
    setTitle(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const onSlugChange = (value: string): void => {
    setSlug(value);
    setSlugTouched(value.trim() !== "");
  };

  const onFormChange = (event: FormEvent<HTMLFormElement>): void => {
    const target = event.target;
    if (target instanceof HTMLTextAreaElement && target.name === "body") {
      setBody(target.value);
    }
  };

  return (
    <>
      <div className={adminCard}>
        <form ref={formRef} action={action} noValidate onChange={onFormChange} className="space-y-4">
          {project ? <input type="hidden" name="id" value={project.id} /> : null}

          <FormMessage error={state.error} success={successMessage} />
          <RequiredNote />
          <WizardProgress steps={steps} current={wizard.index} onSelect={goTo} />

          {!isReview && wizard.current ? (
            <WizardStepHeader step={wizard.current} index={wizard.index} total={steps.length} />
          ) : null}

          <WizardPanel stepId="basics" active={wizard.index === 0}>
            <div>
              <label htmlFor="title" className={adminLabel}>
                Title
                <RequiredMark />
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={title}
                onChange={(event) => onTitleChange(event.target.value)}
                required
                minLength={3}
                maxLength={140}
                placeholder="Project or case study name"
                className={adminInput}
              />
              <FieldError message={errors?.title} />
            </div>

            <div>
              <label htmlFor="slug" className={adminLabel}>
                Slug
                <RequiredMark />
              </label>
              <input
                id="slug"
                name="slug"
                type="text"
                value={slug}
                onChange={(event) => onSlugChange(event.target.value)}
                required
                minLength={2}
                maxLength={100}
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                placeholder="auto-generated-from-title"
                className={`${adminInput} font-mono text-[0.85rem]`}
              />
              <p className="mt-1.5 text-xs text-muted">
                Public URL: /work/{slug || "…"}. Lowercase letters, numbers and single hyphens.
              </p>
              <FieldError message={errors?.slug} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category" className={adminLabel}>
                  Category
                  <RequiredMark />
                </label>
                <input
                  id="category"
                  name="category"
                  type="text"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="e.g. Platform"
                  className={adminInput}
                />
                <FieldError message={errors?.category} />
              </div>

              <div>
                <label htmlFor="group" className={adminLabel}>
                  Group
                  <RequiredMark />
                </label>
                <select
                  id="group"
                  name="group"
                  value={group}
                  onChange={(event) => setGroup(event.target.value as DisciplineGroupId)}
                  required
                  className={adminInput}
                >
                  <option value="digital">Digital</option>
                  <option value="systems">Systems</option>
                </select>
                <FieldError message={errors?.group} />
              </div>
            </div>
          </WizardPanel>

          <WizardPanel stepId="summary" active={wizard.index === 1}>
            <div>
              <label htmlFor="summary" className={adminLabel}>
                Summary
                <RequiredMark />
              </label>
              <textarea
                id="summary"
                name="summary"
                rows={3}
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                required
                minLength={10}
                maxLength={500}
                placeholder="Short description shown on the work index and cards."
                className={adminTextarea}
              />
              <FieldError message={errors?.summary} />
            </div>

            <div>
              <label htmlFor="tags" className={adminLabel}>
                Tags
              </label>
              <input
                id="tags"
                name="tags"
                type="text"
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="platform, typescript, design"
                className={adminInput}
              />
              <p className="mt-1.5 text-xs text-muted">Comma-separated, up to 12 tags.</p>
              <FieldError message={firstError(errors, "tags")} />
            </div>
          </WizardPanel>

          <WizardPanel stepId="body" active={wizard.index === 2}>
            <MarkdownEditor
              name="body"
              label="Case study body"
              defaultValue={project?.body ?? ""}
              rows={8}
              required
              minLength={20}
              hint="Markdown with GFM tables, task lists and syntax-highlighted code blocks. Raw HTML is not rendered."
            />
            <FieldError message={firstError(errors, "body")} />
          </WizardPanel>

          <WizardPanel stepId="details" active={wizard.index === 3}>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="role" className={adminLabel}>
                  Role
                </label>
                <input
                  id="role"
                  name="role"
                  type="text"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  maxLength={140}
                  placeholder="Lead engineer"
                  className={adminInput}
                />
                <FieldError message={errors?.role} />
              </div>
              <div>
                <label htmlFor="timeline" className={adminLabel}>
                  Timeline
                </label>
                <input
                  id="timeline"
                  name="timeline"
                  type="text"
                  value={timeline}
                  onChange={(event) => setTimeline(event.target.value)}
                  maxLength={140}
                  placeholder="2025 — 6 weeks"
                  className={adminInput}
                />
                <FieldError message={errors?.timeline} />
              </div>
              <div>
                <label htmlFor="team" className={adminLabel}>
                  Team
                </label>
                <input
                  id="team"
                  name="team"
                  type="text"
                  value={team}
                  onChange={(event) => setTeam(event.target.value)}
                  maxLength={200}
                  placeholder="Solo, or names and roles"
                  className={adminInput}
                />
                <FieldError message={errors?.team} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="liveUrl" className={adminLabel}>
                  Live URL
                </label>
                <input
                  id="liveUrl"
                  name="liveUrl"
                  type="url"
                  inputMode="url"
                  value={liveUrl}
                  onChange={(event) => setLiveUrl(event.target.value)}
                  maxLength={500}
                  placeholder="https://…"
                  className={adminInput}
                />
                <FieldError message={errors?.liveUrl} />
              </div>
              <div>
                <label htmlFor="repoUrl" className={adminLabel}>
                  Repository URL
                </label>
                <input
                  id="repoUrl"
                  name="repoUrl"
                  type="url"
                  inputMode="url"
                  value={repoUrl}
                  onChange={(event) => setRepoUrl(event.target.value)}
                  maxLength={500}
                  placeholder="https://github.com/…"
                  className={adminInput}
                />
                <FieldError message={errors?.repoUrl} />
              </div>
            </div>
          </WizardPanel>

          <WizardPanel stepId="structure" active={wizard.index === 4}>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="facts" className={adminLabel}>
                  Facts
                </label>
                <textarea
                  id="facts"
                  name="facts"
                  rows={3}
                  value={facts}
                  onChange={(event) => setFacts(event.target.value)}
                  placeholder={"Role: Lead engineer\nTimeline: 6 weeks"}
                  className={`${adminTextarea} min-h-16 font-mono text-[0.82rem]`}
                  style={{ minHeight: "4rem" }}
                />
                <p className="mt-1.5 text-xs text-muted">{PAIRS_HINT} (max 6)</p>
                <FieldError message={firstError(errors, "facts")} />
              </div>
              <div>
                <label htmlFor="outline" className={adminLabel}>
                  Outline
                </label>
                <textarea
                  id="outline"
                  name="outline"
                  rows={3}
                  value={outline}
                  onChange={(event) => setOutline(event.target.value)}
                  placeholder={"The problem: What was not working\nSystem design: How the pieces fit"}
                  className={`${adminTextarea} min-h-16 font-mono text-[0.82rem]`}
                  style={{ minHeight: "4rem" }}
                />
                <p className="mt-1.5 text-xs text-muted">{PAIRS_HINT} (max 6)</p>
                <FieldError message={firstError(errors, "outline")} />
              </div>
              <div>
                <label htmlFor="systemPath" className={adminLabel}>
                  System path
                </label>
                <textarea
                  id="systemPath"
                  name="systemPath"
                  rows={3}
                  value={systemPath}
                  onChange={(event) => setSystemPath(event.target.value)}
                  placeholder={"Request: Enters through one typed API\nQueue: Slow work waits outside the request"}
                  className={`${adminTextarea} min-h-16 font-mono text-[0.82rem]`}
                  style={{ minHeight: "4rem" }}
                />
                <p className="mt-1.5 text-xs text-muted">
                  Ordered steps from input to outcome. {PAIRS_HINT} (max 8)
                </p>
                <FieldError message={firstError(errors, "systemPath")} />
              </div>
              <div>
                <label htmlFor="engineeringNotes" className={adminLabel}>
                  Engineering notes
                </label>
                <textarea
                  id="engineeringNotes"
                  name="engineeringNotes"
                  rows={3}
                  value={engineeringNotes}
                  onChange={(event) => setEngineeringNotes(event.target.value)}
                  placeholder={"Why this approach: The trade-off that mattered\nHow we know it works: The check we used"}
                  className={`${adminTextarea} min-h-16 font-mono text-[0.82rem]`}
                  style={{ minHeight: "4rem" }}
                />
                <p className="mt-1.5 text-xs text-muted">
                  Decisions, trade-offs and lessons. {PAIRS_HINT} (max 8)
                </p>
                <FieldError message={firstError(errors, "engineeringNotes")} />
              </div>
            </div>
          </WizardPanel>

          <WizardPanel stepId="media" active={wizard.index === 5}>
            <div>
              <MediaUploader
                name="coverUrl"
                altName="coverAlt"
                initialUrl={project?.coverUrl ?? ""}
                initialAlt={project?.coverAlt ?? ""}
                kind="image"
                label="Cover image"
                hint="Upload an image or paste a /media/… or https://… path."
              />
              <FieldError message={errors?.coverUrl} />
              <FieldError message={errors?.coverAlt} />
            </div>

            <div className="sm:max-w-xs">
              <label htmlFor="art" className={adminLabel}>
                Card art
              </label>
              <select
                id="art"
                name="art"
                value={art}
                onChange={(event) => setArt(event.target.value as ProjectArt)}
                className={adminInput}
              >
                <option value="dashboard">Dashboard</option>
                <option value="network">Network</option>
                <option value="device">Device</option>
              </select>
              <FieldError message={errors?.art} />
            </div>
          </WizardPanel>

          <WizardPanel stepId="publishing" active={wizard.index === 6}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="status" className={adminLabel}>
                  Status
                  <RequiredMark />
                </label>
                <select
                  id="status"
                  name="status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as ContentStatus)}
                  required
                  className={adminInput}
                >
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                </select>
                <FieldError message={errors?.status} />
              </div>

              <div>
                <label htmlFor="publishedAt" className={adminLabel}>
                  Publish date
                </label>
                <input
                  id="publishedAt"
                  name="publishedAt"
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(event) => setPublishedAt(event.target.value)}
                  className={adminInput}
                />
                <p className="mt-1.5 text-xs text-muted">Used for published and scheduled projects.</p>
                <FieldError message={errors?.publishedAt} />
              </div>
            </div>

            <div className="sm:max-w-xs">
              <label htmlFor="sortOrder" className={adminLabel}>
                Sort order
              </label>
              <input
                id="sortOrder"
                name="sortOrder"
                type="number"
                min={0}
                max={9999}
                step={1}
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className={adminInput}
              />
              <p className="mt-1.5 text-xs text-muted">Lower numbers appear first.</p>
              <FieldError message={errors?.sortOrder} />
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="featured"
                  checked={featured}
                  onChange={(event) => setFeatured(event.target.checked)}
                  className="mt-0.5 size-4 accent-ember"
                />
                <span>
                  <span className="block font-medium">Featured project</span>
                  <span className="block text-xs text-muted">Show this case study in featured spots.</span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name="isPlaceholder"
                  checked={isPlaceholder}
                  onChange={(event) => setIsPlaceholder(event.target.checked)}
                  className="mt-0.5 size-4 accent-ember"
                />
                <span>Mark as sample/placeholder (shows a badge on the public card)</span>
              </label>
            </div>
          </WizardPanel>

          <WizardPanel stepId="seo" active={wizard.index === 7}>
            <div>
              <label htmlFor="seoTitle" className={adminLabel}>
                SEO title
              </label>
              <input
                id="seoTitle"
                name="seoTitle"
                type="text"
                value={seoTitle}
                onChange={(event) => setSeoTitle(event.target.value)}
                maxLength={70}
                placeholder="Defaults to the project title"
                className={adminInput}
              />
              <p className="mt-1.5 text-xs text-muted">Up to 70 characters.</p>
              <FieldError message={errors?.seoTitle} />
            </div>

            <div>
              <label htmlFor="seoDescription" className={adminLabel}>
                SEO description
              </label>
              <textarea
                id="seoDescription"
                name="seoDescription"
                rows={3}
                value={seoDescription}
                onChange={(event) => setSeoDescription(event.target.value)}
                maxLength={180}
                placeholder="Defaults to the summary"
                className={adminTextarea}
              />
              <p className="mt-1.5 text-xs text-muted">Up to 180 characters.</p>
              <FieldError message={errors?.seoDescription} />
            </div>
          </WizardPanel>

          <WizardPanel stepId="review" active={isReview}>
            <header>
              <h2 className="display text-xl">{isEdit ? "Review & save" : "Review & create"}</h2>
            </header>
            <div className="grid gap-2 xl:grid-cols-2 [&_dl]:xl:grid-cols-2">
            <SummaryGroup title="Basics" onEdit={() => goTo(0)}>
              <SummaryItem label="Title">{notSet(title)}</SummaryItem>
              <SummaryItem label="Slug">
                {slug.trim() ? (
                  <>
                    <span className="font-mono">{slug}</span>
                    <span className="text-muted"> · /work/{slug}</span>
                  </>
                ) : (
                  notSet(slug)
                )}
              </SummaryItem>
              <SummaryItem label="Category">{notSet(category)}</SummaryItem>
              <SummaryItem label="Group">{group === "digital" ? "Digital" : "Systems"}</SummaryItem>
            </SummaryGroup>

            <SummaryGroup title="Summary & tags" onEdit={() => goTo(1)}>
              <SummaryItem label="Summary" wide>
                {summary.trim() ? truncate(summary, 140) : notSet(summary)}
              </SummaryItem>
              <SummaryItem label="Tags">{notSet(tags)}</SummaryItem>
            </SummaryGroup>

            <SummaryGroup title="Case study body" onEdit={() => goTo(2)}>
              <SummaryItem label="Body" wide>
                {body.trim() ? (
                  <>
                    <span className="block">{truncate(body, 140)}</span>
                    <span className="mt-1 block text-xs text-muted">
                      {wordCount(body)} words · {body.trim().length} characters
                    </span>
                  </>
                ) : (
                  notSet(body)
                )}
              </SummaryItem>
            </SummaryGroup>

            <SummaryGroup title="Project details" onEdit={() => goTo(3)}>
              <SummaryItem label="Role">{notSet(role)}</SummaryItem>
              <SummaryItem label="Timeline">{notSet(timeline)}</SummaryItem>
              <SummaryItem label="Team">{notSet(team)}</SummaryItem>
              <SummaryItem label="Live URL">{notSet(liveUrl)}</SummaryItem>
              <SummaryItem label="Repository URL">{notSet(repoUrl)}</SummaryItem>
            </SummaryGroup>

            <SummaryGroup title="Story structure" onEdit={() => goTo(4)}>
              <SummaryItem label="Facts" wide>
                {facts.trim() ? truncate(facts, 140) : notSet(facts)}
              </SummaryItem>
              <SummaryItem label="Outline" wide>
                {outline.trim() ? truncate(outline, 140) : notSet(outline)}
              </SummaryItem>
              <SummaryItem label="System path" wide>
                {systemPath.trim() ? truncate(systemPath, 140) : notSet(systemPath)}
              </SummaryItem>
              <SummaryItem label="Engineering notes" wide>
                {engineeringNotes.trim() ? truncate(engineeringNotes, 140) : notSet(engineeringNotes)}
              </SummaryItem>
            </SummaryGroup>

            <SummaryGroup title="Media" onEdit={() => goTo(5)}>
              <SummaryItem label="Image URL">{notSet(coverUrl)}</SummaryItem>
              <SummaryItem label="Alt text">{notSet(coverAlt)}</SummaryItem>
              <SummaryItem label="Card art">{artLabel(art)}</SummaryItem>
            </SummaryGroup>

            <SummaryGroup title="Publishing" onEdit={() => goTo(6)}>
              <SummaryItem label="Status">{notSet(status)}</SummaryItem>
              <SummaryItem label="Publish date">{notSet(publishedAt)}</SummaryItem>
              <SummaryItem label="Sort order">{notSet(sortOrder)}</SummaryItem>
              <SummaryItem label="Featured">{featured ? "Yes" : "No"}</SummaryItem>
              <SummaryItem label="Placeholder">{isPlaceholder ? "Yes" : "No"}</SummaryItem>
            </SummaryGroup>

            <SummaryGroup title="SEO" onEdit={() => goTo(7)}>
              <SummaryItem label="SEO title">{notSet(seoTitle)}</SummaryItem>
              <SummaryItem label="SEO description">{notSet(seoDescription)}</SummaryItem>
            </SummaryGroup>
            </div>
          </WizardPanel>

          <WizardActions
            canBack={wizard.index > 0}
            onBack={wizard.back}
            onNext={wizard.next}
            isReview={isReview}
            submitLabel={isEdit ? "Save changes" : "Create project"}
            pendingLabel="Saving…"
          />
        </form>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link href="/admin/work" className={adminButtonGhost}>
          Back to work
        </Link>
        {project && project.status === "published" ? (
          <Link href={`/work/${project.slug}`} target="_blank" rel="noreferrer" className={adminButtonGhost}>
            View live <ArrowUpRight size={14} aria-hidden />
          </Link>
        ) : null}
      </div>

      {project ? (
        <section
          className={`${adminCard} mt-6 flex flex-col gap-4 border-ember/20 sm:flex-row sm:items-center sm:justify-between`}
          aria-label="Delete project"
        >
          <div>
            <h2 className="display text-xl">Delete project</h2>
            <p className="mt-1 text-sm text-muted">
              Permanently removes this case study and its public page. This cannot be undone.
            </p>
          </div>
          <form action={deleteProjectAction}>
            <input type="hidden" name="id" value={project.id} />
            <SubmitButton
              className={adminButtonDanger}
              pendingLabel="Deleting…"
              confirm="Delete this project? This cannot be undone."
            >
              <Trash2 size={14} aria-hidden /> Delete project
            </SubmitButton>
          </form>
        </section>
      ) : null}
    </>
  );
}
