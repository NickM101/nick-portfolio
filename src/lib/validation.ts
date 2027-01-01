import { z } from "zod";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 100);
}

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(100, "Slug must be 100 characters or fewer.")
  .regex(SLUG_PATTERN, "Use lowercase letters, numbers and single hyphens only.");

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((value) => (value ? value : null));

/** Accepts a site-relative upload path or an absolute http(s) URL. */
export const mediaUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => value === "" || /^\/(?!\/)[^\s]*$/.test(value) || /^https?:\/\/[^\s]+$/i.test(value),
    "Enter an upload path or a full http(s) URL.",
  );

export const optionalMediaUrl = mediaUrlSchema
  .optional()
  .nullable()
  .transform((value) => (value ? value : null));

const tagSchema = z.string().trim().min(1).max(40);

const optionalDate = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((value) => (value ? value : null));

const booleanWithDefault = (fallback: boolean) =>
  z.boolean().optional().transform((value) => value ?? fallback);

const stringList = (maxItems: number, maxLength = 200) =>
  z
    .array(z.string().trim().min(1).max(maxLength))
    .max(maxItems)
    .optional()
    .transform((value) => value ?? []);

export const WORKFLOW_STATES = [
  "draft",
  "legal_review",
  "exec_approval",
  "scheduled",
  "published",
  "archived",
] as const;

export const articleInputSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(140),
  slug: slugSchema,
  topic: z.string().trim().min(2, "Add a topic.").max(60),
  group: z.enum(["digital", "systems"]),
  status: z.enum(["draft", "scheduled", "published", "archived"]).default("draft"),
  workflowState: z.enum(WORKFLOW_STATES).optional(),
  excerpt: z.string().trim().min(10, "Excerpt must be at least 10 characters.").max(400),
  body: z.string().trim().min(20, "Body must be at least 20 characters."),
  coverUrl: optionalMediaUrl,
  coverAlt: z.string().trim().max(240).default(""),
  heroCaption: z.string().trim().max(400).default(""),
  heroCredit: z.string().trim().max(200).default(""),
  transcriptUrl: optionalMediaUrl,
  tags: z.array(tagSchema).max(12, "Use 12 tags or fewer.").default([]),
  featured: booleanWithDefault(false),
  publishedAt: optionalDate,
  embargoUntil: optionalDate,
  expiresAt: optionalDate,
  lastReviewedAt: optionalDate,
  seoTitle: optionalText(70),
  seoDescription: optionalText(180),
  canonicalUrl: optionalMediaUrl,
  seoKeywords: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  robotsIndex: booleanWithDefault(true),
  robotsFollow: booleanWithDefault(true),
  maxSnippet: z
    .union([z.number(), z.string()])
    .optional()
    .nullable()
    .transform((value) => {
      if (value === null || value === undefined || value === "") return null;
      const parsed = typeof value === "number" ? value : Number.parseInt(value, 10);
      return Number.isFinite(parsed) && parsed >= -1 ? Math.min(parsed, 9999) : null;
    }),
  maxImagePreview: z.enum(["none", "standard", "large"]).default("large"),
  ogTitle: optionalText(100),
  ogDescription: optionalText(300),
  ogImage: optionalMediaUrl,
  twitterCard: z.enum(["summary", "summary_large_image", "app", "player"]).default("summary_large_image"),
  schemaType: z.enum(["Article", "NewsArticle", "BlogPosting"]).default("Article"),
  alternativeHeadline: optionalText(140),
  aboutEntities: stringList(20),
  mentionsEntities: stringList(30),
  publisherName: optionalText(120),
  publisherLogo: optionalMediaUrl,
  contentType: z.enum(["blog", "report", "briefing", "release", "note"]).default("blog"),
  locale: z
    .string()
    .trim()
    .max(20)
    .refine((value) => value === "" || /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(value), "Use a locale like en-US.")
    .default("en-US"),
  translationGroupId: optionalText(120),
  machineTranslated: booleanWithDefault(false),
  disclosureType: z.enum(["editorial", "press_release", "sponsored"]).default("editorial"),
  forwardLooking: booleanWithDefault(false),
  jurisdictionRestrictions: stringList(40, 12),
  authorId: z.string().trim().min(1, "Choose an author.").max(100).default("owner"),
  reviewerId: optionalText(160),
  approvedAt: optionalDate,
  approvalNotes: optionalText(2000),
  businessUnit: z.string().trim().max(120).default(""),
  region: z.string().trim().max(120).default(""),
}).superRefine((value, ctx) => {
  if (value.coverUrl && !value.coverAlt.trim()) {
    ctx.addIssue({ code: "custom", path: ["coverAlt"], message: "Add alt text for the cover image." });
  }
  if (value.ogImage && !value.ogImage.trim()) {
    ctx.addIssue({ code: "custom", path: ["ogImage"], message: "Enter a valid Open Graph image URL." });
  }
  if (value.publishedAt && value.expiresAt && Date.parse(value.expiresAt) <= Date.parse(value.publishedAt)) {
    ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Expiry must be after the publish date." });
  }
  if (value.publishedAt && value.embargoUntil && Date.parse(value.embargoUntil) < Date.parse(value.publishedAt)) {
    ctx.addIssue({ code: "custom", path: ["embargoUntil"], message: "Embargo must be on or after the publish date." });
  }
  const lifecycle = value.workflowState ?? value.status;
  const publishing = lifecycle === "scheduled" || lifecycle === "published";
  if (publishing) {
    if (!value.authorId.trim()) {
      ctx.addIssue({ code: "custom", path: ["authorId"], message: "Assign an author before publishing." });
    }
    if (!value.locale.trim()) {
      ctx.addIssue({ code: "custom", path: ["locale"], message: "Add a locale before publishing." });
    }
    if (!value.reviewerId || !value.approvedAt) {
      ctx.addIssue({
        code: "custom",
        path: ["reviewerId"],
        message: "Record reviewer sign-off and approval time before publishing or scheduling.",
      });
    }
  }
});

/** Normalized, validated article fields ready for the database. */
export type ArticleInput = z.input<typeof articleInputSchema>;
export type ParsedArticleInput = z.output<typeof articleInputSchema>;

export const projectInputSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(140),
  slug: slugSchema,
  category: z.string().trim().min(2, "Add a category.").max(80),
  group: z.enum(["digital", "systems"]),
  summary: z.string().trim().min(10, "Summary must be at least 10 characters.").max(500),
  body: z.string().trim().min(20, "Case study body must be at least 20 characters."),
  tags: z.array(tagSchema).max(12, "Use 12 tags or fewer.").default([]),
  art: z.enum(["dashboard", "network", "device"]).default("dashboard"),
  coverUrl: optionalMediaUrl,
  coverAlt: z.string().trim().max(240).default(""),
  status: z.enum(["draft", "scheduled", "published"]),
  featured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  role: z.string().trim().max(140).default(""),
  timeline: z.string().trim().max(140).default(""),
  team: z.string().trim().max(200).default(""),
  liveUrl: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || /^https?:\/\/[^\s]+$/i.test(value), "Enter a full http(s) URL.")
    .transform((value) => (value ? value : null))
    .optional()
    .nullable(),
  repoUrl: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || /^https?:\/\/[^\s]+$/i.test(value), "Enter a full http(s) URL.")
    .transform((value) => (value ? value : null))
    .optional()
    .nullable(),
  facts: z.array(z.object({ label: z.string().trim().max(60), value: z.string().trim().max(300) })).max(6).default([]),
  outline: z.array(z.object({ label: z.string().trim().max(60), value: z.string().trim().max(600) })).max(6).default([]),
  systemPath: z.array(z.object({ label: z.string().trim().max(80), value: z.string().trim().max(400) })).max(8).default([]),
  engineeringNotes: z.array(z.object({ label: z.string().trim().max(80), value: z.string().trim().max(1200) })).max(8).default([]),
  isPlaceholder: z.boolean().default(false),
  publishedAt: z.string().trim().optional().nullable(),
  seoTitle: optionalText(70),
  seoDescription: optionalText(180),
}).superRefine((value, ctx) => {
  if (value.coverUrl && !value.coverAlt.trim()) {
    ctx.addIssue({ code: "custom", path: ["coverAlt"], message: "Add alt text for the cover image." });
  }
});

export type ProjectInput = z.infer<typeof projectInputSchema>;

export const resumeEntrySchema = z.object({
  kind: z.enum(["experience", "education", "skill-group", "credential"]),
  title: z.string().trim().min(2, "Add a title.").max(160),
  organization: z.string().trim().max(160).default(""),
  location: z.string().trim().max(120).default(""),
  startDate: z.string().trim().max(40).default(""),
  endDate: z.string().trim().max(40).default(""),
  current: z.boolean().default(false),
  description: z.string().trim().max(2000).default(""),
  bullets: z.array(z.string().trim().min(1).max(500)).max(12).default([]),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export type ResumeEntryInput = z.infer<typeof resumeEntrySchema>;

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
  phone: z
    .string()
    .trim()
    .max(40, "Keep your phone number under 40 characters.")
    .refine(
      (value) => value === "" || (/^[+\d][\d\s().-]*$/.test(value) && value.replace(/\D/g, "").length >= 5),
      "Enter a valid phone number.",
    )
    .default(""),
  subject: z.string().trim().max(160).default(""),
  message: z.string().trim().min(20, "Please write at least 20 characters.").max(5000),
  /** Honeypot: real visitors never fill this hidden field. */
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.infer<typeof contactFormSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter your email address."),
  password: z.string().min(1, "Enter your password.").max(200),
});
