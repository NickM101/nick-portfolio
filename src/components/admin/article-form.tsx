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
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Languages,
  LoaderCircle,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type {
  Article,
  ArticleAuthor,
  ArticleContentType,
  DisclosureType,
  Profile,
  RobotsImagePreview,
  SchemaType,
  TwitterCardType,
  WorkflowState,
} from "@/content/types";
import { initialActionState, type ActionState } from "@/lib/forms";
import { slugify } from "@/lib/validation";
import { buildArticleJsonLd } from "@/lib/article-meta";
import { deleteArticleAction, saveArticleAction } from "@/app/admin/actions/articles";
import { MediaUploader } from "./media-uploader";
import dynamic from "next/dynamic";
import { ArticlePreview, type ArticlePreviewProps } from "./article-preview";
import { ArticleReview, type ReadinessItem, type ReviewCardData } from "./article-review";
import { PublishChecks } from "./publish-checks";
import { SubmitButton } from "./submit-button";
import {
  WizardPanel,
  WizardProgress,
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
  StatusBadge,
  adminButton,
  adminButtonDanger,
  adminButtonGhost,
  adminButtonGhostSm,
  adminButtonSm,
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

function nowLocal(): string {
  return toDatetimeLocal(new Date().toISOString());
}

function localToIso(value: string): string | null {
  if (!value.trim()) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function parseList(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function firstError(errors: Record<string, string> | undefined, key: string): string | undefined {
  if (!errors) return undefined;
  if (errors[key]) return errors[key];
  const prefix = `${key}.`;
  const match = Object.keys(errors).find((candidate) => candidate.startsWith(prefix));
  return match ? errors[match] : undefined;
}

interface AuditIssue {
  field: string;
  severity: "info" | "warning" | "error";
  message: string;
  suggestion: string;
}
interface AuditResult {
  score: number;
  summary: string;
  issues: AuditIssue[];
}
interface TranslationResult {
  title: string;
  excerpt: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
}

const MarkdownEditor = dynamic(() => import("./markdown-editor").then((module) => module.MarkdownEditor), {
  ssr: false,
  loading: () => (
    <div className="grid min-h-48 place-items-center rounded-xl border border-line bg-paper text-sm text-muted">
      Loading editor…
    </div>
  ),
});

const WORKFLOW_OPTIONS: { value: WorkflowState; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "legal_review", label: "Legal review" },
  { value: "exec_approval", label: "Exec approval" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export function ArticleForm({
  article,
  saved = false,
  authors,
  profile,
  pageEyebrow,
  pageTitle,
  pageSubtitle,
}: {
  article?: Article | null;
  saved?: boolean;
  authors: ArticleAuthor[];
  profile: Profile;
  pageEyebrow?: string;
  /** Page heading shown in the form header row alongside the stepper and assistant. */
  pageTitle?: string;
  pageSubtitle?: string;
}): ReactElement {
  const [state, action] = useActionState<ActionState, FormData>(saveArticleAction, initialActionState);

  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(article));
  const [topic, setTopic] = useState(article?.topic ?? "");
  const [group, setGroup] = useState<"digital" | "systems">(article?.group ?? "digital");
  const [workflowState, setWorkflowState] = useState<WorkflowState>(article?.workflowState ?? "draft");
  const [contentType, setContentType] = useState<ArticleContentType>(article?.contentType ?? "blog");
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [body, setBody] = useState(article?.body ?? "");
  const [tags, setTags] = useState(article?.tags.join(", ") ?? "");
  const [featured, setFeatured] = useState(article?.featured ?? false);
  const [publishedAt, setPublishedAt] = useState(toDatetimeLocal(article?.publishedAt));
  const [embargoUntil, setEmbargoUntil] = useState(toDatetimeLocal(article?.embargoUntil));
  const [expiresAt, setExpiresAt] = useState(toDatetimeLocal(article?.expiresAt));
  const [lastReviewedAt, setLastReviewedAt] = useState(toDatetimeLocal(article?.lastReviewedAt));
  const [seoTitle, setSeoTitle] = useState(article?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(article?.seoDescription ?? "");
  const [canonicalUrl, setCanonicalUrl] = useState(article?.canonicalUrl ?? (article ? `/writing/${article.slug}` : ""));
  const [canonicalTouched, setCanonicalTouched] = useState(Boolean(article));
  const [seoKeywords, setSeoKeywords] = useState(article?.seoKeywords.join(", ") ?? "");
  const [robotsIndex, setRobotsIndex] = useState(article?.robotsIndex ?? true);
  const [robotsFollow, setRobotsFollow] = useState(article?.robotsFollow ?? true);
  const [maxSnippet, setMaxSnippet] = useState(article?.maxSnippet !== null && article?.maxSnippet !== undefined ? String(article.maxSnippet) : "");
  const [maxImagePreview, setMaxImagePreview] = useState<RobotsImagePreview>(article?.maxImagePreview ?? "large");
  const [ogTitle, setOgTitle] = useState(article?.ogTitle ?? "");
  const [ogDescription, setOgDescription] = useState(article?.ogDescription ?? "");
  const [ogImage, setOgImage] = useState(article?.ogImage ?? "");
  const [twitterCard, setTwitterCard] = useState<TwitterCardType>(article?.twitterCard ?? "summary_large_image");
  const [schemaType, setSchemaType] = useState<SchemaType>(article?.schemaType ?? "Article");
  const [alternativeHeadline, setAlternativeHeadline] = useState(article?.alternativeHeadline ?? "");
  const [aboutEntities, setAboutEntities] = useState(article?.aboutEntities.join(", ") ?? "");
  const [mentionsEntities, setMentionsEntities] = useState(article?.mentionsEntities.join(", ") ?? "");
  const [publisherName, setPublisherName] = useState(article?.publisherName ?? "");
  const [publisherLogo, setPublisherLogo] = useState(article?.publisherLogo ?? "");
  const [locale, setLocale] = useState(article?.locale ?? "en-US");
  const [translationGroupId, setTranslationGroupId] = useState(article?.translationGroupId ?? "");
  const [machineTranslated, setMachineTranslated] = useState(article?.machineTranslated ?? false);
  const [disclosureType, setDisclosureType] = useState<DisclosureType>(article?.disclosureType ?? "editorial");
  const [forwardLooking, setForwardLooking] = useState(article?.forwardLooking ?? false);
  const [jurisdictionRestrictions, setJurisdictionRestrictions] = useState(article?.jurisdictionRestrictions.join(", ") ?? "");
  const [authorId, setAuthorId] = useState(article?.authorId ?? authors[0]?.id ?? "owner");
  const [reviewerId, setReviewerId] = useState(article?.reviewerId ?? "");
  const [approvedAt, setApprovedAt] = useState(toDatetimeLocal(article?.approvedAt));
  const [approvalNotes, setApprovalNotes] = useState(article?.approvalNotes ?? "");
  const [businessUnit, setBusinessUnit] = useState(article?.businessUnit ?? "");
  const [region, setRegion] = useState(article?.region ?? "");
  const [coverUrl, setCoverUrl] = useState(article?.coverUrl ?? "");
  const [coverAlt, setCoverAlt] = useState(article?.coverAlt ?? "");
  const [heroCaption, setHeroCaption] = useState(article?.heroCaption ?? "");
  const [heroCredit, setHeroCredit] = useState(article?.heroCredit ?? "");
  const [transcriptUrl, setTranscriptUrl] = useState(article?.transcriptUrl ?? "");

  const [aiBusy, setAiBusy] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditResult | null>(null);
  const [targetLocale, setTargetLocale] = useState("fr-FR");
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [draftNotes, setDraftNotes] = useState("");
  const [bodyFullscreen, setBodyFullscreen] = useState(false);

  const isEdit = Boolean(article);
  const simpleWorkflow = authors.length <= 1;
  const steps = useMemo<WizardStep[]>(
    () => [
      { id: "basics", title: "Basics", description: "Headline, URL and the core classification for this article." },
      { id: "summary", title: "Summary & tags", description: "The short summary, tags and featured placement used across the site." },
      { id: "body", title: "Body", description: "Write in Markdown with a live public preview. Open full-page mode for more room." },
      { id: "media", title: "Media", description: "Hero image, captions and optional supporting media." },
      { id: "governance", title: "Governance & workflow", description: simpleWorkflow ? "Choose a status and publish time." : "Lifecycle state, publishing window and sign-off details." },
      { id: "compliance", title: "Ownership & compliance", description: "Author attribution, disclosures and jurisdiction notes." },
      { id: "seo", title: "SEO & social", description: "Search metadata, robots directives and social sharing previews." },
      { id: "schema", title: "Structured data", description: "Schema.org type, entities and the generated JSON-LD preview." },
      { id: "localization", title: "Localization", description: "Locale, translation grouping and machine translation tools." },
      { id: "review", title: isEdit ? "Review & save" : "Review & create", description: "Check readiness, review each section and confirm before saving." },
    ],
    [isEdit, simpleWorkflow],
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
    if (!bodyFullscreen) return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setBodyFullscreen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [bodyFullscreen]);

  const onTitleChange = (value: string): void => {
    setTitle(value);
    if (!slugTouched) {
      const nextSlug = slugify(value);
      setSlug(nextSlug);
      if (!canonicalTouched) setCanonicalUrl(nextSlug ? `/writing/${nextSlug}` : "");
    }
  };

  const onSlugChange = (value: string): void => {
    setSlug(value);
    setSlugTouched(value.trim() !== "");
    if (!canonicalTouched) setCanonicalUrl(value.trim() ? `/writing/${value.trim()}` : "");
  };

  const onFormChange = (event: FormEvent<HTMLFormElement>): void => {
    void event;
  };

  const aiContext = () => ({
    title,
    body,
    excerpt,
    topic,
    notes: draftNotes,
    tags: parseList(tags),
    locale,
    contentType,
    disclosureType,
    forwardLooking,
    canonicalUrl: canonicalUrl || `/writing/${slug}`,
    seoTitle,
    seoDescription,
    coverAlt,
    hasCover: Boolean(coverUrl.trim()),
  });

  const runAssistant = async <T,>(actionName: string, extra?: Record<string, unknown>): Promise<T | null> => {
    setAiBusy(actionName);
    setAiError(null);
    setAiNotice(null);
    try {
      const response = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionName, context: aiContext(), ...extra }),
      });
      const data = (await response.json().catch(() => ({}))) as { result?: T; error?: string };
      if (!response.ok || data.result === undefined) {
        throw new Error(data.error ?? "The assistant could not complete that request.");
      }
      return data.result;
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "The assistant could not complete that request.");
      return null;
    } finally {
      setAiBusy(null);
    }
  };

  const generateMetadata = async (): Promise<void> => {
    const result = await runAssistant<{
      topic: string;
      slug: string;
      excerpt: string;
      tags: string[];
      seoTitle: string;
      seoDescription: string;
      coverAlt: string;
      contentType: ArticleContentType;
      schemaType: SchemaType;
      alternativeHeadline: string;
    }>("metadata");
    if (!result) return;
    setTopic(result.topic);
    setSlug(result.slug);
    setSlugTouched(true);
    if (!canonicalTouched || canonicalUrl === `/writing/${slug}`) setCanonicalUrl(`/writing/${result.slug}`);
    setExcerpt(result.excerpt);
    setTags(result.tags.join(", "));
    setSeoTitle(result.seoTitle);
    setSeoDescription(result.seoDescription);
    if (coverUrl.trim() && result.coverAlt) setCoverAlt(result.coverAlt);
    setContentType(result.contentType);
    setSchemaType(result.schemaType);
    setAlternativeHeadline(result.alternativeHeadline ?? "");
    setAiNotice("Metadata generated from the title and body. Review the fields before saving.");
  };

  const generateDraft = async (): Promise<void> => {
    if (title.trim().length < 3) {
      setAiError("Add a title (at least 3 characters) before asking the assistant to draft.");
      setAiNotice(null);
      return;
    }
    const result = await runAssistant<{ body: string }>("draft");
    if (!result) return;
    setBody(result.body);
    setAiNotice("Draft body generated from your title and notes. Review and edit it before saving.");
  };

  const runAudit = async (): Promise<void> => {
    const result = await runAssistant<AuditResult>("audit");
    if (!result) return;
    setAudit(result);
    setAiNotice("Editorial audit complete.");
  };

  const runEditorAi = async (
    mode: "continue" | "rewrite" | "shorten",
    selection: string,
  ): Promise<string | null> => {
    setAiError(null);
    try {
      const response = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "edit", mode, selection, context: aiContext() }),
      });
      const data = (await response.json().catch(() => ({}))) as { result?: { text?: string }; error?: string };
      if (!response.ok || !data.result?.text) {
        throw new Error(data.error ?? "The assistant could not edit that text.");
      }
      return data.result.text;
    } catch (error) {
      setAiError(error instanceof Error ? error.message : "The assistant could not edit that text.");
      return null;
    }
  };

  const runTranslation = async (): Promise<void> => {
    const result = await runAssistant<TranslationResult>("translate", { targetLocale });
    if (!result) return;
    setTranslation(result);
    setAiNotice(`Translation for ${targetLocale} is ready to review.`);
  };

  const applyTranslation = (): void => {
    if (!translation) return;
    setTitle(translation.title);
    setExcerpt(translation.excerpt);
    setBody(translation.body);
    setSeoTitle(translation.seoTitle);
    setSeoDescription(translation.seoDescription);
    setLocale(targetLocale);
    setMachineTranslated(true);
    if (!translationGroupId) setTranslationGroupId(slug || "translation-group");
    setTranslation(null);
    setAiNotice("Translation applied. Review the body and save as the localized version.");
  };

  const authorName = authors.find((item) => item.id === authorId)?.name || `${profile.firstName} ${profile.lastName}`.trim();
  const resolvedAuthor = authors.find((item) => item.id === authorId) ?? authors[0];
  const previewArticle = useMemo<Article>(() => {
    const now = new Date().toISOString();
    return {
      id: article?.id ?? "preview",
      slug: slug || "preview",
      title: title || "Untitled article",
      topic,
      group,
      status: workflowState === "archived" ? "archived" : "draft",
      workflowState,
      excerpt,
      body,
      coverUrl: coverUrl || null,
      coverAlt,
      heroCaption,
      heroCredit,
      transcriptUrl: transcriptUrl || null,
      tags: parseList(tags),
      featured,
      publishedAt: localToIso(publishedAt),
      embargoUntil: localToIso(embargoUntil),
      expiresAt: localToIso(expiresAt),
      lastReviewedAt: localToIso(lastReviewedAt),
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      canonicalUrl: canonicalUrl || null,
      seoKeywords: parseList(seoKeywords),
      robotsIndex,
      robotsFollow,
      maxSnippet: maxSnippet.trim() === "" ? null : Number.parseInt(maxSnippet, 10) || null,
      maxImagePreview,
      ogTitle: ogTitle || null,
      ogDescription: ogDescription || null,
      ogImage: ogImage || null,
      twitterCard,
      schemaType,
      alternativeHeadline: alternativeHeadline || null,
      aboutEntities: parseList(aboutEntities),
      mentionsEntities: parseList(mentionsEntities),
      publisherName: publisherName || null,
      publisherLogo: publisherLogo || null,
      contentType,
      locale: locale || "en-US",
      translationGroupId: translationGroupId || null,
      machineTranslated,
      disclosureType,
      forwardLooking,
      jurisdictionRestrictions: parseList(jurisdictionRestrictions),
      authorId,
      reviewerId: reviewerId || null,
      approvedAt: localToIso(approvedAt),
      approvalNotes: approvalNotes || null,
      businessUnit,
      region,
      createdAt: article?.createdAt ?? now,
      updatedAt: now,
      readingMinutes: Math.max(1, Math.ceil(wordCount(body) / 220)),
    };
  }, [
    article, slug, title, topic, group, workflowState, excerpt, body, coverUrl, coverAlt, heroCaption, heroCredit,
    transcriptUrl, tags, featured, publishedAt, embargoUntil, expiresAt, lastReviewedAt, seoTitle, seoDescription,
    canonicalUrl, seoKeywords, robotsIndex, robotsFollow, maxSnippet, maxImagePreview, ogTitle, ogDescription,
    ogImage, twitterCard, schemaType, alternativeHeadline, aboutEntities, mentionsEntities, publisherName,
    publisherLogo, contentType, locale, translationGroupId, machineTranslated, disclosureType, forwardLooking,
    jurisdictionRestrictions, authorId, reviewerId, approvedAt, approvalNotes, businessUnit, region,
  ]);

  const jsonLdPreview = useMemo(() => {
    const author: ArticleAuthor =
      resolvedAuthor ?? {
        id: authorId,
        name: authorName,
        role: profile.role,
        bio: profile.description,
        credentials: profile.yearsOfExperience,
        url: null,
        sameAs: [],
        verified: true,
      };
    return buildArticleJsonLd(previewArticle, author, profile);
  }, [previewArticle, resolvedAuthor, authorId, authorName, profile]);

  const jsonLdText = useMemo(() => JSON.stringify(jsonLdPreview, null, 2), [jsonLdPreview]);

  const simpleWorkflowValues = ["draft", "scheduled", "published", "archived"];
  const simpleWorkflowOptions = WORKFLOW_OPTIONS.filter((option) => simpleWorkflowValues.includes(option.value));
  const workflowOptions =
    simpleWorkflow && !simpleWorkflowOptions.some((option) => option.value === workflowState)
      ? [...WORKFLOW_OPTIONS.filter((option) => option.value === workflowState), ...simpleWorkflowOptions]
      : simpleWorkflow
        ? simpleWorkflowOptions
        : WORKFLOW_OPTIONS;
  const needsApproval = workflowState === "scheduled" || workflowState === "published";
  const effectiveReviewerId = reviewerId.trim() || (simpleWorkflow ? authorId || "owner" : "");
  const effectiveApprovedAt = approvedAt || (simpleWorkflow && needsApproval ? nowLocal() : "");

  const previewProps: ArticlePreviewProps = {
    title,
    topic,
    excerpt,
    body,
    coverUrl,
    coverAlt,
    caption: heroCaption,
    credit: heroCredit,
    tags: parseList(tags),
    locale,
    contentType,
    disclosureType,
    forwardLooking,
    machineTranslated,
    authorName,
    publishedAt,
  };

  const stateLabel = WORKFLOW_OPTIONS.find((option) => option.value === workflowState)?.label ?? workflowState;
  const reviewCards: ReviewCardData[] = [
    {
      id: "basics",
      title: "Basics",
      stepIndex: 0,
      complete: title.trim().length >= 3 && slug.trim().length >= 2 && topic.trim().length >= 2,
      items: [
        { label: "Title", value: notSet(title) },
        {
          label: "Slug",
          value: slug.trim() ? (
            <>
              <span className="font-mono">{slug}</span>
              <span className="text-muted"> · /writing/{slug}</span>
            </>
          ) : (
            notSet(slug)
          ),
        },
        { label: "Topic", value: notSet(topic) },
        { label: "Group", value: group === "digital" ? "Digital" : "Systems" },
        { label: "Type", value: contentType },
      ],
    },
    {
      id: "summary",
      title: "Summary & tags",
      stepIndex: 1,
      complete: excerpt.trim().length >= 10,
      items: [
        { label: "Excerpt", value: notSet(truncate(excerpt, 180)) },
        { label: "Tags", value: notSet(tags) },
        { label: "Featured", value: featured ? "Yes" : "No" },
      ],
    },
    {
      id: "body",
      title: "Body",
      stepIndex: 2,
      complete: body.trim().length >= 20,
      items: [
        {
          label: "Draft",
          value: body.trim() ? (
            <>
              {truncate(body, 170)}
              <span className="mt-1 block text-muted">
                {wordCount(body)} words · {body.trim().length} characters
              </span>
            </>
          ) : (
            notSet(body)
          ),
        },
      ],
    },
    {
      id: "media",
      title: "Media",
      stepIndex: 3,
      complete: !coverUrl.trim() || Boolean(coverAlt.trim()),
      items: [
        { label: "Hero image", value: notSet(coverUrl) },
        { label: "Alt text", value: notSet(coverAlt) },
        { label: "Caption", value: notSet(heroCaption) },
        { label: "Credit", value: notSet(heroCredit) },
      ],
    },
    {
      id: "governance",
      title: "Governance & workflow",
      stepIndex: 4,
      complete: !needsApproval || simpleWorkflow || Boolean(reviewerId.trim() && approvedAt),
      items: [
        { label: "State", value: stateLabel },
        { label: "Publish at", value: notSet(publishedAt) },
        ...(simpleWorkflow
          ? []
          : [
              { label: "Embargo", value: notSet(embargoUntil) },
              { label: "Expires", value: notSet(expiresAt) },
              { label: "Reviewer", value: notSet(reviewerId) },
              { label: "Approved", value: notSet(approvedAt) },
            ]),
        ...(simpleWorkflow
          ? [{ label: "Approval", value: needsApproval ? "Recorded automatically (single author)" : "Not required" }]
          : [{ label: "Approval notes", value: notSet(truncate(approvalNotes, 120)) }]),
      ],
    },
    {
      id: "compliance",
      title: "Ownership & compliance",
      stepIndex: 5,
      complete: Boolean(authorId.trim() && locale.trim()),
      items: [
        { label: "Author", value: notSet(authorName) },
        { label: "Disclosure", value: disclosureType.replace("_", " ") },
        { label: "Forward-looking", value: forwardLooking ? "Yes" : "No" },
        { label: "Business unit", value: notSet(businessUnit) },
        { label: "Region", value: notSet(region) },
        { label: "Jurisdiction restrictions", value: notSet(jurisdictionRestrictions) },
      ],
    },
    {
      id: "seo",
      title: "SEO & social",
      stepIndex: 6,
      complete: Boolean((seoTitle.trim() || title.trim()) && (seoDescription.trim() || excerpt.trim())),
      items: [
        { label: "SEO title", value: notSet(seoTitle) },
        { label: "Meta description", value: notSet(truncate(seoDescription, 160)) },
        { label: "Canonical", value: notSet(canonicalUrl || `/writing/${slug}`) },
        { label: "OG title", value: notSet(ogTitle) },
        { label: "Twitter card", value: twitterCard },
        { label: "Keywords", value: notSet(seoKeywords) },
      ],
    },
    {
      id: "schema",
      title: "Structured data",
      stepIndex: 7,
      complete: true,
      items: [
        { label: "Schema type", value: schemaType },
        { label: "Alternative headline", value: notSet(alternativeHeadline) },
        { label: "About entities", value: notSet(aboutEntities) },
        { label: "Mentions", value: notSet(mentionsEntities) },
        { label: "Publisher", value: notSet(publisherName) },
      ],
    },
    {
      id: "localization",
      title: "Localization",
      stepIndex: 8,
      complete: Boolean(locale.trim()),
      items: [
        { label: "Locale", value: locale || "en-US" },
        { label: "Translation group", value: notSet(translationGroupId) },
        { label: "Machine translated", value: machineTranslated ? "Yes" : "No" },
      ],
    },
  ];

  const readiness: ReadinessItem[] = [
    {
      label: "Title & URL",
      ready: title.trim().length >= 3 && slug.trim().length >= 2,
      hint: title.trim() ? `/writing/${slug || "…"}` : "Add a headline and slug",
    },
    {
      label: "Topic & type",
      ready: topic.trim().length >= 2,
      hint: topic.trim() ? `${topic} · ${contentType}` : "Choose a topic",
    },
    {
      label: "Excerpt",
      ready: excerpt.trim().length >= 10,
      hint: excerpt.trim() ? `${excerpt.trim().length} characters` : "Add a short summary",
    },
    {
      label: "Body",
      ready: body.trim().length >= 20,
      hint: body.trim() ? `${wordCount(body)} words` : "Draft or write the Markdown body",
    },
    {
      label: "Author & locale",
      ready: Boolean(authorId.trim() && locale.trim()),
      hint: `${authorName}/${locale || "en-US"}`,
    },
    {
      label: "Publishing workflow",
      ready: !needsApproval || simpleWorkflow || Boolean(reviewerId.trim() && approvedAt),
      hint: simpleWorkflow
        ? needsApproval
          ? "Sign-off recorded automatically"
          : `${stateLabel} · no sign-off needed`
        : needsApproval
          ? reviewerId.trim() && approvedAt
            ? `Reviewer ${reviewerId}`
            : "Reviewer sign-off required to publish"
          : `${stateLabel}`,
    },
    {
      label: "SEO basics",
      ready: Boolean((seoTitle.trim() || title.trim()) && (seoDescription.trim() || excerpt.trim())),
      hint: seoTitle.trim() || seoDescription.trim() ? "Search metadata present" : "Falls back to title and excerpt",
    },
    {
      label: "Media",
      ready: !coverUrl.trim() || Boolean(coverAlt.trim()),
      hint: coverUrl.trim() ? (coverAlt.trim() ? "Alt text set" : "Add cover alt text") : "Optional",
    },
  ];

  return (
    <>
      <form ref={formRef} action={action} noValidate onChange={onFormChange} className="space-y-3">
        {article ? <input type="hidden" name="id" value={article.id} /> : null}

        <header className="rounded-2xl border border-line bg-card px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <div className="flex min-w-0 items-center gap-2">
              {pageEyebrow ? <span className="label shrink-0 text-ember">{pageEyebrow}</span> : null}
              {pageEyebrow ? <span aria-hidden className="size-1 shrink-0 rounded-full bg-muted/60" /> : null}
              <h1 className="display truncate text-base sm:text-lg">
                {pageTitle ?? (isEdit ? "Edit article" : "New article")}
              </h1>
            </div>
            {pageSubtitle ? <p className="min-w-0 truncate text-xs text-muted">{pageSubtitle}</p> : null}
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
              <p className="label text-ember">
                Step {isReview ? steps.length : wizard.index + 1} of {steps.length}
              </p>
              <div className="mt-0.5 flex flex-col">
                <h2 className="display text-2xl sm:text-[1.7rem]">
                  {isReview ? (isEdit ? "Review & save" : "Review & create") : wizard.current?.title}
                </h2>
                {!isReview && wizard.current?.description ? (
                  <p className="mt-0.5 text-sm text-muted">{wizard.current.description}</p>
                ) : null}
              </div>
            </div>

            <div
              role="group"
              aria-label="Writing assistant"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => void generateDraft()}
                disabled={aiBusy !== null}
                title="Draft a full Markdown body from the title and notes"
                className={adminButtonGhostSm}
              >
                {aiBusy === "draft" ? (
                  <LoaderCircle size={13} aria-hidden className="animate-spin" />
                ) : (
                  <Sparkles size={13} aria-hidden />
                )}
                Draft with AI
              </button>
              <button
                type="button"
                onClick={() => void generateMetadata()}
                disabled={aiBusy !== null}
                title="Auto-fill topic, slug, excerpt, tags and SEO fields"
                className={adminButtonGhostSm}
              >
                {aiBusy === "metadata" ? (
                  <LoaderCircle size={13} aria-hidden className="animate-spin" />
                ) : (
                  <Sparkles size={13} aria-hidden />
                )}
                Auto-fill
              </button>
              <button
                type="button"
                onClick={() => void runAudit()}
                disabled={aiBusy !== null}
                title="Audit SEO, accessibility and compliance"
                className={adminButtonGhostSm}
              >
                {aiBusy === "audit" ? (
                  <LoaderCircle size={13} aria-hidden className="animate-spin" />
                ) : (
                  <ShieldCheck size={13} aria-hidden />
                )}
                Audit
              </button>
            </div>
          </div>
          <div className="mt-2.5 border-t border-line pt-2.5">
            <WizardProgress steps={steps} current={wizard.index} onSelect={goTo} compact />
          </div>
        </header>

        <FormMessage error={state.error} success={successMessage} />

        {aiError || aiNotice || audit ? (
          <section aria-label="Assistant result" className="rounded-xl border border-line bg-card p-3">
            {aiError ? (
              <p role="alert" className="text-xs text-ember">
                {aiError}
              </p>
            ) : null}
            {aiNotice ? (
              <p role="status" className="text-xs text-forest">
                {aiNotice}
              </p>
            ) : null}
            {audit ? (
              <div className="mt-2 rounded-lg border border-line bg-paper/60 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                    {audit.score >= 90 ? (
                      <CheckCircle2 size={15} aria-hidden className="text-forest" />
                    ) : (
                      <AlertTriangle size={15} aria-hidden className="text-amber-700" />
                    )}
                    Editorial score {audit.score}/100
                  </span>
                  <button
                    type="button"
                    onClick={() => setAudit(null)}
                    className="ml-auto text-xs text-muted hover:text-ember"
                  >
                    Dismiss
                  </button>
                </div>
                <p className="mt-1 text-xs text-muted">{audit.summary}</p>
                {audit.issues.length > 0 ? (
                  <ul className="mt-2 space-y-1.5">
                    {audit.issues.map((issue, index) => (
                      <li key={`${issue.field}-${index}`} className="text-xs">
                        <span
                          className={`label mr-2 rounded-full px-2 py-0.5 ${
                            issue.severity === "error"
                              ? "bg-ember/10 text-ember"
                              : issue.severity === "warning"
                                ? "bg-amber-500/10 text-amber-800"
                                : "bg-paper-deep text-muted"
                          }`}
                        >
                          {issue.field}
                        </span>
                        {issue.message}
                        {issue.suggestion ? <span className="block text-muted">{issue.suggestion}</span> : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        <div className={adminCard}>
          <RequiredNote />
          <div className="mt-3 space-y-4 pb-4">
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
                placeholder="A clear, specific headline"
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
                Public URL: /writing/{slug || "…"}. Lowercase letters, numbers and single hyphens.
              </p>
              <FieldError message={errors?.slug} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="topic" className={adminLabel}>
                  Topic
                  <RequiredMark />
                </label>
                <input
                  id="topic"
                  name="topic"
                  type="text"
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  required
                  minLength={2}
                  maxLength={60}
                  placeholder="e.g. Systems design"
                  className={adminInput}
                />
                <FieldError message={errors?.topic} />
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
                  onChange={(event) => setGroup(event.target.value as "digital" | "systems")}
                  required
                  className={adminInput}
                >
                  <option value="digital">Digital</option>
                  <option value="systems">Systems</option>
                </select>
                <FieldError message={errors?.group} />
              </div>

              <div>
                <label htmlFor="contentType" className={adminLabel}>
                  Content type
                </label>
                <select
                  id="contentType"
                  name="contentType"
                  value={contentType}
                  onChange={(event) => setContentType(event.target.value as ArticleContentType)}
                  className={adminInput}
                >
                  <option value="blog">Blog</option>
                  <option value="note">Note</option>
                  <option value="briefing">Briefing</option>
                  <option value="report">Report</option>
                  <option value="release">Release</option>
                </select>
                <FieldError message={errors?.contentType} />
              </div>
            </div>
          </WizardPanel>

          <WizardPanel stepId="summary" active={wizard.index === 1}>
            <div>
              <label htmlFor="excerpt" className={adminLabel}>
                Excerpt
                <RequiredMark />
              </label>
              <textarea
                id="excerpt"
                name="excerpt"
                rows={2}
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                required
                minLength={10}
                maxLength={400}
                placeholder="One or two sentences shown on the writing index and cards."
                className={adminTextarea}
              />
              <FieldError message={errors?.excerpt} />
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
                placeholder="design, architecture, notes"
                className={adminInput}
              />
              <p className="mt-1.5 text-xs text-muted">Comma-separated, up to 12 tags.</p>
              <FieldError message={firstError(errors, "tags")} />
            </div>

            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                name="featured"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="mt-0.5 size-4 accent-ember"
              />
              <span>
                <span className="block font-medium">Featured article</span>
                <span className="block text-xs text-muted">Highlight this piece on the writing page.</span>
              </span>
            </label>
          </WizardPanel>

          <WizardPanel stepId="body" active={wizard.index === 2}>
            <div className="rounded-xl border border-line bg-paper/50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="label flex items-center gap-1.5 text-ember">
                  <Sparkles size={13} aria-hidden /> Draft with AI
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void generateDraft()}
                    disabled={aiBusy !== null}
                    className={adminButtonGhostSm}
                  >
                    {aiBusy === "draft" ? (
                      <LoaderCircle size={13} aria-hidden className="animate-spin" />
                    ) : (
                      <Sparkles size={13} aria-hidden />
                    )}
                    Draft article
                  </button>
                  <button
                    type="button"
                    onClick={() => setBodyFullscreen(true)}
                    className={adminButtonGhostSm}
                  >
                    <Maximize2 size={13} aria-hidden /> Full-page mode
                  </button>
                </div>
              </div>
              <label htmlFor="draftNotes" className={`${adminLabel} mt-2.5`}>
                Outline or notes (optional)
              </label>
              <textarea
                id="draftNotes"
                rows={2}
                value={draftNotes}
                onChange={(event) => setDraftNotes(event.target.value)}
                placeholder="Key points, sections, examples or angle for the draft…"
                className={adminTextarea}
              />
              <p className="mt-1.5 text-xs text-muted">
                Generates a full Markdown body from the title, excerpt, topic and notes. Nothing is saved until you submit.
              </p>
            </div>

            {bodyFullscreen ? (
              <div className="rounded-xl border border-dashed border-line bg-paper/50 p-4 text-sm text-muted">
                Editing in full-page mode.{" "}
                <button
                  type="button"
                  onClick={() => setBodyFullscreen(false)}
                  className="font-medium text-ember underline decoration-ember/30 underline-offset-2 hover:decoration-ember"
                >
                  Return to inline editor
                </button>
              </div>
            ) : (
              <MarkdownEditor
                name="body"
                label="Body"
                value={body}
                rows={11}
                required
                minLength={20}
                onChange={setBody}
                runAiAction={runEditorAi}
                hint="Markdown with GFM tables, task lists and syntax-highlighted code blocks. Raw HTML is not rendered. Use Split or Preview to see the public book layout before saving."
                renderPreview={(value) => <ArticlePreview {...previewProps} body={value} />}
              />
            )}
            <FieldError message={firstError(errors, "body")} />
          </WizardPanel>

          <WizardPanel stepId="media" active={wizard.index === 3}>
            <MediaUploader
              name="coverUrl"
              altName="coverAlt"
              initialUrl={article?.coverUrl ?? ""}
              initialAlt={article?.coverAlt ?? ""}
              kind="image"
              label="Hero / cover image"
              hint="Upload an image or paste a /media/… or https://… path."
              onUrlChange={setCoverUrl}
              onAltChange={setCoverAlt}
            />
            <FieldError message={errors?.coverUrl} />
            <FieldError message={errors?.coverAlt} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="heroCaption" className={adminLabel}>
                  Caption
                </label>
                <input
                  id="heroCaption"
                  name="heroCaption"
                  type="text"
                  value={heroCaption}
                  onChange={(event) => setHeroCaption(event.target.value)}
                  maxLength={400}
                  className={adminInput}
                />
                <FieldError message={errors?.heroCaption} />
              </div>
              <div>
                <label htmlFor="heroCredit" className={adminLabel}>
                  Credit
                </label>
                <input
                  id="heroCredit"
                  name="heroCredit"
                  type="text"
                  value={heroCredit}
                  onChange={(event) => setHeroCredit(event.target.value)}
                  maxLength={200}
                  className={adminInput}
                />
                <FieldError message={errors?.heroCredit} />
              </div>
            </div>
            <div>
              <label htmlFor="transcriptUrl" className={adminLabel}>
                Transcript URL
              </label>
              <input
                id="transcriptUrl"
                name="transcriptUrl"
                type="text"
                value={transcriptUrl}
                onChange={(event) => setTranscriptUrl(event.target.value)}
                placeholder="/media/… or https://…"
                className={adminInput}
              />
              <FieldError message={errors?.transcriptUrl} />
            </div>
          </WizardPanel>

          <WizardPanel stepId="governance" active={wizard.index === 4}>
            {simpleWorkflow ? (
              <p className="rounded-xl border border-line bg-paper/50 px-3 py-2 text-xs text-muted">
                Single-author workspace: legal review, exec approval and reviewer sign-off fields are simplified.
                Publishing and scheduling record your sign-off automatically.
              </p>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="workflowState" className={adminLabel}>
                  {simpleWorkflow ? "Status" : "Lifecycle state"}
                  <RequiredMark />
                </label>
                <select
                  id="workflowState"
                  name="workflowState"
                  value={workflowState}
                  onChange={(event) => setWorkflowState(event.target.value as WorkflowState)}
                  required
                  className={adminInput}
                >
                  {workflowOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-muted">
                  {simpleWorkflow
                    ? "Choose draft, scheduled, published or archived."
                    : "Scheduled and published require reviewer sign-off and approval time."}
                </p>
                <FieldError message={errors?.workflowState} />
                <FieldError message={errors?.status} />
              </div>
              <div>
                <label htmlFor="publishedAt" className={adminLabel}>
                  Publish at
                </label>
                <input
                  id="publishedAt"
                  name="publishedAt"
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(event) => setPublishedAt(event.target.value)}
                  className={adminInput}
                />
                <p className="mt-1.5 text-xs text-muted">Used for scheduled and published articles.</p>
                <FieldError message={errors?.publishedAt} />
              </div>
              {simpleWorkflow ? (
                <>
                  {/* Preserve advanced values without cluttering the single-author workflow. */}
                  <input type="hidden" name="embargoUntil" value={embargoUntil} />
                  <input type="hidden" name="expiresAt" value={expiresAt} />
                  <input type="hidden" name="lastReviewedAt" value={lastReviewedAt} />
                  <input type="hidden" name="approvalNotes" value={approvalNotes} />
                  <input type="hidden" name="reviewerId" value={effectiveReviewerId} />
                  <input type="hidden" name="approvedAt" value={effectiveApprovedAt} />
                </>
              ) : (
                <>
                  <div>
                    <label htmlFor="embargoUntil" className={adminLabel}>
                      Embargo until
                    </label>
                    <input
                      id="embargoUntil"
                      name="embargoUntil"
                      type="datetime-local"
                      value={embargoUntil}
                      onChange={(event) => setEmbargoUntil(event.target.value)}
                      className={adminInput}
                    />
                    <FieldError message={errors?.embargoUntil} />
                  </div>
                  <div>
                    <label htmlFor="expiresAt" className={adminLabel}>
                      Expires at
                    </label>
                    <input
                      id="expiresAt"
                      name="expiresAt"
                      type="datetime-local"
                      value={expiresAt}
                      onChange={(event) => setExpiresAt(event.target.value)}
                      className={adminInput}
                    />
                    <p className="mt-1.5 text-xs text-muted">Expired articles are hidden from the public site automatically.</p>
                    <FieldError message={errors?.expiresAt} />
                  </div>
                </>
              )}
            </div>
            {!simpleWorkflow ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="reviewerId" className={adminLabel}>
                    Reviewer
                  </label>
                  <input
                    id="reviewerId"
                    name="reviewerId"
                    type="text"
                    value={reviewerId}
                    onChange={(event) => setReviewerId(event.target.value)}
                    placeholder="Reviewer name or ID"
                    className={adminInput}
                  />
                  <FieldError message={errors?.reviewerId} />
                </div>
                <div>
                  <label htmlFor="approvedAt" className={adminLabel}>
                    Approved at
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="approvedAt"
                      name="approvedAt"
                      type="datetime-local"
                      value={approvedAt}
                      onChange={(event) => setApprovedAt(event.target.value)}
                      className={adminInput}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!reviewerId.trim()) setReviewerId("owner");
                        setApprovedAt(nowLocal());
                      }}
                      className={`${adminButtonGhost} shrink-0`}
                    >
                      Approve now
                    </button>
                  </div>
                  <FieldError message={errors?.approvedAt} />
                </div>
                <div>
                  <label htmlFor="lastReviewedAt" className={adminLabel}>
                    Last reviewed at
                  </label>
                  <input
                    id="lastReviewedAt"
                    name="lastReviewedAt"
                    type="datetime-local"
                    value={lastReviewedAt}
                    onChange={(event) => setLastReviewedAt(event.target.value)}
                    className={adminInput}
                  />
                  <FieldError message={errors?.lastReviewedAt} />
                </div>
                <div>
                  <label htmlFor="approvalNotes" className={adminLabel}>
                    Approval notes
                  </label>
                  <input
                    id="approvalNotes"
                    name="approvalNotes"
                    type="text"
                    value={approvalNotes}
                    onChange={(event) => setApprovalNotes(event.target.value)}
                    maxLength={2000}
                    placeholder="Optional sign-off notes"
                    className={adminInput}
                  />
                  <FieldError message={errors?.approvalNotes} />
                </div>
              </div>
            ) : null}
          </WizardPanel>

          <WizardPanel stepId="compliance" active={wizard.index === 5}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="authorId" className={adminLabel}>
                  Author
                  <RequiredMark />
                </label>
                <select
                  id="authorId"
                  name="authorId"
                  value={authorId}
                  onChange={(event) => setAuthorId(event.target.value)}
                  required
                  className={adminInput}
                >
                  {authors.map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.name}
                      {author.role ? ` — ${author.role}` : ""}
                      {author.verified ? " ✓" : ""}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-muted">Verified bio and credentials come from the author profile.</p>
                <FieldError message={errors?.authorId} />
              </div>
              <div>
                <label htmlFor="disclosureType" className={adminLabel}>
                  Disclosure type
                </label>
                <select
                  id="disclosureType"
                  name="disclosureType"
                  value={disclosureType}
                  onChange={(event) => setDisclosureType(event.target.value as DisclosureType)}
                  className={adminInput}
                >
                  <option value="editorial">Editorial</option>
                  <option value="press_release">Press release</option>
                  <option value="sponsored">Sponsored</option>
                </select>
                <FieldError message={errors?.disclosureType} />
              </div>
              <div>
                <label htmlFor="businessUnit" className={adminLabel}>
                  Business unit
                </label>
                <input
                  id="businessUnit"
                  name="businessUnit"
                  type="text"
                  value={businessUnit}
                  onChange={(event) => setBusinessUnit(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. Engineering"
                  className={adminInput}
                />
                <FieldError message={errors?.businessUnit} />
              </div>
              <div>
                <label htmlFor="region" className={adminLabel}>
                  Region
                </label>
                <input
                  id="region"
                  name="region"
                  type="text"
                  value={region}
                  onChange={(event) => setRegion(event.target.value)}
                  maxLength={120}
                  placeholder="e.g. EMEA"
                  className={adminInput}
                />
                <FieldError message={errors?.region} />
              </div>
              <div>
                <label htmlFor="jurisdictionRestrictions" className={adminLabel}>
                  Jurisdiction restrictions
                </label>
                <input
                  id="jurisdictionRestrictions"
                  name="jurisdictionRestrictions"
                  type="text"
                  value={jurisdictionRestrictions}
                  onChange={(event) => setJurisdictionRestrictions(event.target.value)}
                  placeholder="Comma-separated country codes, e.g. US, CA"
                  className={adminInput}
                />
                <p className="mt-1.5 text-xs text-muted">ISO country codes or region identifiers where distribution is restricted.</p>
                <FieldError message={firstError(errors, "jurisdictionRestrictions")} />
              </div>
            </div>
            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                name="forwardLooking"
                checked={forwardLooking}
                onChange={(event) => setForwardLooking(event.target.checked)}
                className="mt-0.5 size-4 accent-ember"
              />
              <span>
                <span className="block font-medium">Contains forward-looking statements</span>
                <span className="block text-xs text-muted">Adds a public disclosure notice to the article.</span>
              </span>
            </label>
          </WizardPanel>

          <WizardPanel stepId="seo" active={wizard.index === 6}>
            <div className="grid gap-4 sm:grid-cols-2">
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
                  placeholder="Defaults to the article title"
                  className={adminInput}
                />
                <p className="mt-1.5 text-xs text-muted">~50–60 characters. Up to 70.</p>
                <FieldError message={errors?.seoTitle} />
              </div>
              <div>
                <label htmlFor="canonicalUrl" className={adminLabel}>
                  Canonical URL
                </label>
                <input
                  id="canonicalUrl"
                  name="canonicalUrl"
                  type="text"
                  value={canonicalUrl}
                  onChange={(event) => {
                    setCanonicalUrl(event.target.value);
                    setCanonicalTouched(event.target.value.trim() !== "");
                  }}
                  placeholder={`/writing/${slug || "slug"}`}
                  className={`${adminInput} font-mono text-[0.8rem]`}
                />
                <p className="mt-1.5 text-xs text-muted">Defaults to /writing/{slug || "slug"}.</p>
                <FieldError message={errors?.canonicalUrl} />
              </div>
            </div>
            <div>
              <label htmlFor="seoDescription" className={adminLabel}>
                Meta description
              </label>
              <textarea
                id="seoDescription"
                name="seoDescription"
                rows={2}
                value={seoDescription}
                onChange={(event) => setSeoDescription(event.target.value)}
                maxLength={180}
                placeholder="Defaults to the excerpt"
                className={adminTextarea}
              />
              <p className="mt-1.5 text-xs text-muted">~150–160 characters. Up to 180.</p>
              <FieldError message={errors?.seoDescription} />
            </div>
            <div>
              <label htmlFor="seoKeywords" className={adminLabel}>
                Keywords
              </label>
              <input
                id="seoKeywords"
                name="seoKeywords"
                type="text"
                value={seoKeywords}
                onChange={(event) => setSeoKeywords(event.target.value)}
                placeholder="systems design, reliability"
                className={adminInput}
              />
              <FieldError message={firstError(errors, "seoKeywords")} />
            </div>

            <fieldset className="rounded-xl border border-line bg-paper/50 p-3">
              <legend className="label px-1 text-muted">Robots directives</legend>
              <div className="flex flex-wrap gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="robotsIndex"
                    checked={robotsIndex}
                    onChange={(event) => setRobotsIndex(event.target.checked)}
                    className="size-4 accent-ember"
                  />
                  Index
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="robotsFollow"
                    checked={robotsFollow}
                    onChange={(event) => setRobotsFollow(event.target.checked)}
                    className="size-4 accent-ember"
                  />
                  Follow
                </label>
                <label className="flex items-center gap-2 text-xs text-muted">
                  Max image preview
                  <select
                    name="maxImagePreview"
                    value={maxImagePreview}
                    onChange={(event) => setMaxImagePreview(event.target.value as RobotsImagePreview)}
                    className={`${adminInput} w-auto py-1`}
                  >
                    <option value="large">large</option>
                    <option value="standard">standard</option>
                    <option value="none">none</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs text-muted">
                  Max snippet
                  <input
                    name="maxSnippet"
                    type="number"
                    value={maxSnippet}
                    onChange={(event) => setMaxSnippet(event.target.value)}
                    placeholder="-1"
                    className={`${adminInput} w-24 py-1`}
                  />
                </label>
              </div>
            </fieldset>

            <fieldset className="rounded-xl border border-line bg-paper/50 p-3">
              <legend className="label px-1 text-muted">Social previews</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ogTitle" className={adminLabel}>
                    Open Graph title
                  </label>
                  <input
                    id="ogTitle"
                    name="ogTitle"
                    type="text"
                    value={ogTitle}
                    onChange={(event) => setOgTitle(event.target.value)}
                    maxLength={100}
                    placeholder="Defaults to SEO title"
                    className={adminInput}
                  />
                  <FieldError message={errors?.ogTitle} />
                </div>
                <div>
                  <label htmlFor="twitterCard" className={adminLabel}>
                    Twitter/X card
                  </label>
                  <select
                    id="twitterCard"
                    name="twitterCard"
                    value={twitterCard}
                    onChange={(event) => setTwitterCard(event.target.value as TwitterCardType)}
                    className={adminInput}
                  >
                    <option value="summary_large_image">summary_large_image</option>
                    <option value="summary">summary</option>
                    <option value="app">app</option>
                    <option value="player">player</option>
                  </select>
                  <FieldError message={errors?.twitterCard} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ogDescription" className={adminLabel}>
                    Open Graph description
                  </label>
                  <textarea
                    id="ogDescription"
                    name="ogDescription"
                    rows={2}
                    value={ogDescription}
                    onChange={(event) => setOgDescription(event.target.value)}
                    maxLength={300}
                    placeholder="Defaults to the meta description"
                    className={adminTextarea}
                  />
                  <FieldError message={errors?.ogDescription} />
                </div>
              </div>
              <div className="mt-3">
                <MediaUploader
                  name="ogImage"
                  initialUrl={article?.ogImage ?? ""}
                  kind="image"
                  label="Open Graph image"
                  hint="Dedicated 1200×630 social preview image. Falls back to the hero image."
                  onUrlChange={setOgImage}
                />
                <FieldError message={errors?.ogImage} />
              </div>
            </fieldset>
          </WizardPanel>

          <WizardPanel stepId="schema" active={wizard.index === 7}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="schemaType" className={adminLabel}>
                  Schema.org type
                </label>
                <select
                  id="schemaType"
                  name="schemaType"
                  value={schemaType}
                  onChange={(event) => setSchemaType(event.target.value as SchemaType)}
                  className={adminInput}
                >
                  <option value="Article">Article</option>
                  <option value="NewsArticle">NewsArticle</option>
                  <option value="BlogPosting">BlogPosting</option>
                </select>
                <FieldError message={errors?.schemaType} />
              </div>
              <div>
                <label htmlFor="alternativeHeadline" className={adminLabel}>
                  Alternative headline
                </label>
                <input
                  id="alternativeHeadline"
                  name="alternativeHeadline"
                  type="text"
                  value={alternativeHeadline}
                  onChange={(event) => setAlternativeHeadline(event.target.value)}
                  maxLength={140}
                  className={adminInput}
                />
                <FieldError message={errors?.alternativeHeadline} />
              </div>
              <div>
                <label htmlFor="aboutEntities" className={adminLabel}>
                  About entity IDs
                </label>
                <input
                  id="aboutEntities"
                  name="aboutEntities"
                  type="text"
                  value={aboutEntities}
                  onChange={(event) => setAboutEntities(event.target.value)}
                  placeholder="URLs, Wikidata IDs or topics"
                  className={adminInput}
                />
                <p className="mt-1.5 text-xs text-muted">Comma-separated entity identifiers for the primary subject.</p>
                <FieldError message={firstError(errors, "aboutEntities")} />
              </div>
              <div>
                <label htmlFor="mentionsEntities" className={adminLabel}>
                  Mentions entity IDs
                </label>
                <input
                  id="mentionsEntities"
                  name="mentionsEntities"
                  type="text"
                  value={mentionsEntities}
                  onChange={(event) => setMentionsEntities(event.target.value)}
                  placeholder="URLs, Wikidata IDs or topics"
                  className={adminInput}
                />
                <FieldError message={firstError(errors, "mentionsEntities")} />
              </div>
              <div>
                <label htmlFor="publisherName" className={adminLabel}>
                  Publisher name
                </label>
                <input
                  id="publisherName"
                  name="publisherName"
                  type="text"
                  value={publisherName}
                  onChange={(event) => setPublisherName(event.target.value)}
                  maxLength={120}
                  placeholder={authorName}
                  className={adminInput}
                />
                <FieldError message={errors?.publisherName} />
              </div>
            </div>
            <div>
              <MediaUploader
                name="publisherLogo"
                initialUrl={article?.publisherLogo ?? ""}
                kind="image"
                label="Publisher logo"
                hint="Optional. Defaults to the site icon."
                onUrlChange={setPublisherLogo}
              />
              <FieldError message={errors?.publisherLogo} />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className={adminLabel}>JSON-LD preview</span>
                <span className="text-xs text-muted">Rendered from the current fields</span>
              </div>
              <pre className="max-h-56 overflow-auto rounded-xl border border-line bg-paper p-3 font-mono text-[0.72rem] leading-relaxed text-ink">
                {jsonLdText}
              </pre>
            </div>
          </WizardPanel>

          <WizardPanel stepId="localization" active={wizard.index === 8}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="locale" className={adminLabel}>
                  Locale
                  <RequiredMark />
                </label>
                <input
                  id="locale"
                  name="locale"
                  type="text"
                  value={locale}
                  onChange={(event) => setLocale(event.target.value)}
                  required
                  pattern="[a-z]{2,3}(-[A-Za-z0-9]{2,8})*"
                  placeholder="en-US"
                  className={adminInput}
                />
                <p className="mt-1.5 text-xs text-muted">BCP 47 language tag, e.g. en-US, en-GB, fr-FR.</p>
                <FieldError message={errors?.locale} />
              </div>
              <div>
                <label htmlFor="translationGroupId" className={adminLabel}>
                  Translation group ID
                </label>
                <input
                  id="translationGroupId"
                  name="translationGroupId"
                  type="text"
                  value={translationGroupId}
                  onChange={(event) => setTranslationGroupId(event.target.value)}
                  maxLength={120}
                  placeholder="Shared across localized versions"
                  className={`${adminInput} font-mono text-[0.8rem]`}
                />
                <FieldError message={errors?.translationGroupId} />
              </div>
            </div>
            <label className="flex items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                name="machineTranslated"
                checked={machineTranslated}
                onChange={(event) => setMachineTranslated(event.target.checked)}
                className="mt-0.5 size-4 accent-ember"
              />
              <span>
                <span className="block font-medium">Machine translated</span>
                <span className="block text-xs text-muted">Discloses that this version was translated with machine assistance.</span>
              </span>
            </label>

            <section className="rounded-xl border border-line bg-paper/50 p-3">
              <h3 className="label flex items-center gap-1.5 text-muted">
                <Languages size={13} aria-hidden /> Generate a translation
              </h3>
              <div className="mt-2 flex flex-wrap items-end gap-2">
                <div>
                  <label htmlFor="targetLocale" className={adminLabel}>
                    Target locale
                  </label>
                  <input
                    id="targetLocale"
                    type="text"
                    value={targetLocale}
                    onChange={(event) => setTargetLocale(event.target.value)}
                    className={`${adminInput} w-36`}
                  />
                </div>
                <button type="button" onClick={runTranslation} disabled={aiBusy !== null} className={adminButtonGhost}>
                  {aiBusy === "translate" ? <LoaderCircle size={14} aria-hidden className="animate-spin" /> : <Languages size={14} aria-hidden />}
                  Translate article
                </button>
              </div>
              {translation ? (
                <div className="mt-3 rounded-lg border border-line bg-card p-3 text-sm">
                  <p className="font-medium">{translation.title}</p>
                  <p className="mt-1 text-xs text-muted">{translation.excerpt}</p>
                  <p className="mt-2 max-h-32 overflow-auto whitespace-pre-wrap text-xs leading-relaxed text-muted">
                    {translation.body}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={applyTranslation} className={adminButtonGhost}>
                      Apply translation
                    </button>
                    <button type="button" onClick={() => setTranslation(null)} className={adminButtonGhost}>
                      Discard
                    </button>
                  </div>
                </div>
              ) : null}
            </section>
          </WizardPanel>

          <WizardPanel stepId="review" active={isReview}>
            <ArticleReview
              heading={isEdit ? "Review & save" : "Review & create"}
              description={
                isEdit
                  ? "Check readiness and each section before saving your changes."
                  : "Check readiness and each section before creating the article."
              }
              cards={reviewCards}
              readiness={readiness}
              preview={previewProps}
              onEdit={goTo}
            />
          </WizardPanel>
        </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <div className="flex items-center gap-2">
              {wizard.index > 0 ? (
                <button type="button" onClick={wizard.back} className={adminButtonGhost}>
                  <ArrowLeft size={15} aria-hidden /> Back
                </button>
              ) : null}
              <Link href="/admin/writing" className={adminButtonGhost}>
                Back to writing
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {article && (article.status === "published" || article.status === "scheduled") ? (
                <Link href={`/writing/${article.slug}`} target="_blank" rel="noreferrer" className={adminButtonGhost}>
                  View live <ArrowUpRight size={14} aria-hidden />
                </Link>
              ) : null}
              {isReview ? (
                <SubmitButton className={adminButton} pendingLabel="Saving…">
                  {isEdit ? "Save changes" : "Create article"}
                </SubmitButton>
              ) : (
                <button type="button" onClick={wizard.next} className={adminButton}>
                  Continue <ArrowRight size={15} aria-hidden />
                </button>
              )}
            </div>
          </div>
        </div>

        {bodyFullscreen ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Full-page article editor"
            className="fixed inset-0 z-50 flex flex-col bg-paper-deep"
          >
            <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-card px-4 py-3 sm:px-6">
              <div className="min-w-0 flex-1">
                <p className="label text-ember">Writing mode · Step 3 of {steps.length}</p>
                <h2 className="display mt-0.5 truncate text-xl sm:text-2xl">{title || "Untitled article"}</h2>
              </div>
              <StatusBadge status={workflowState} />
              <span className="text-xs text-muted">
                {wordCount(body)} words · {Math.max(1, Math.ceil(wordCount(body) / 220))} min read
              </span>
              <button
                type="button"
                onClick={() => void generateDraft()}
                disabled={aiBusy !== null}
                className={adminButtonGhostSm}
              >
                {aiBusy === "draft" ? (
                  <LoaderCircle size={13} aria-hidden className="animate-spin" />
                ) : (
                  <Sparkles size={13} aria-hidden />
                )}
                Draft article
              </button>
              <button type="button" onClick={() => setBodyFullscreen(false)} className={adminButtonSm}>
                <X size={14} aria-hidden /> Return to article
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="mx-auto grid max-w-[1600px] gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <div className="min-w-0 rounded-2xl border border-line bg-card p-4 sm:p-5">
                  <MarkdownEditor
                    name="body"
                    label="Body"
                    value={body}
                    rows={24}
                    required
                    minLength={20}
                    onChange={setBody}
                    runAiAction={runEditorAi}
                    hint="Full-page writing mode. Markdown with GFM tables, task lists and code blocks. Changes stay in the form until you save."
                  />
                  <FieldError message={firstError(errors, "body")} />
                </div>
                <aside className="min-w-0 overflow-hidden rounded-2xl border border-line bg-card">
                  <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-2">
                    <h3 className="label text-ember">Live preview</h3>
                    <span className="text-[0.68rem] text-muted">Updates as you write</span>
                  </header>
                  <div className="max-h-[calc(100vh-10rem)] overflow-auto">
                    <ArticlePreview {...previewProps} />
                  </div>
                </aside>
              </div>
            </div>
          </div>
        ) : null}
      </form>

      {article && (article.status === "published" || article.status === "scheduled") ? (
        <div className="mt-6">
          <PublishChecks
            slug={slug || article.slug}
            publishedAt={localToIso(publishedAt)}
            updatedAt={article.updatedAt}
            canonicalUrl={canonicalUrl || `/writing/${slug || article.slug}`}
            robotsIndex={robotsIndex}
          />
        </div>
      ) : null}

      {article ? (
        <section
          className={`${adminCard} mt-6 flex flex-col gap-4 border-ember/20 sm:flex-row sm:items-center sm:justify-between`}
          aria-label="Delete article"
        >
          <div>
            <h2 className="display text-xl">Delete article</h2>
            <p className="mt-1 text-sm text-muted">
              Permanently removes this article and its public page. This cannot be undone.
            </p>
          </div>
          <form action={deleteArticleAction}>
            <input type="hidden" name="id" value={article.id} />
            <SubmitButton
              className={adminButtonDanger}
              pendingLabel="Deleting…"
              confirm="Delete this article? This cannot be undone."
            >
              <Trash2 size={14} aria-hidden /> Delete article
            </SubmitButton>
          </form>
        </section>
      ) : null}
    </>
  );
}
