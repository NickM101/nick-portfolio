import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

const now = () => Date.now();

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at").notNull().$defaultFn(now),
  updatedAt: integer("updated_at").notNull().$defaultFn(now),
});

export const sessions = sqliteTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at").notNull(),
    createdAt: integer("created_at").notNull().$defaultFn(now),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

/** Failed sign-in attempts, used to throttle brute-force attempts across processes. */
export const authAttempts = sqliteTable(
  "auth_attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    key: text("key").notNull(),
    createdAt: integer("created_at").notNull().$defaultFn(now),
  },
  (table) => [index("auth_attempts_key_idx").on(table.key, table.createdAt)],
);

export const authors = sqliteTable("authors", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull().default(""),
  bio: text("bio").notNull().default(""),
  credentials: text("credentials").notNull().default(""),
  url: text("url"),
  sameAs: text("same_as", { mode: "json" }).$type<string[]>().notNull().default([]),
  verified: integer("verified", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at").notNull().$defaultFn(now),
  updatedAt: integer("updated_at").notNull().$defaultFn(now),
});

export const articles = sqliteTable(
  "articles",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    topic: text("topic").notNull(),
    group: text("group", { enum: ["digital", "systems"] }).notNull().default("digital"),
    status: text("status", { enum: ["draft", "scheduled", "published", "archived"] }).notNull().default("draft"),
    workflowState: text("workflow_state", {
      enum: ["draft", "legal_review", "exec_approval", "scheduled", "published", "archived"],
    })
      .notNull()
      .default("draft"),
    excerpt: text("excerpt").notNull().default(""),
    body: text("body").notNull().default(""),
    coverUrl: text("cover_url"),
    coverAlt: text("cover_alt").notNull().default(""),
    heroCaption: text("hero_caption").notNull().default(""),
    heroCredit: text("hero_credit").notNull().default(""),
    transcriptUrl: text("transcript_url"),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    publishedAt: integer("published_at"),
    embargoUntil: integer("embargo_until"),
    expiresAt: integer("expires_at"),
    lastReviewedAt: integer("last_reviewed_at"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    canonicalUrl: text("canonical_url"),
    seoKeywords: text("seo_keywords", { mode: "json" }).$type<string[]>().notNull().default([]),
    robotsIndex: integer("robots_index", { mode: "boolean" }).notNull().default(true),
    robotsFollow: integer("robots_follow", { mode: "boolean" }).notNull().default(true),
    maxSnippet: integer("max_snippet"),
    maxImagePreview: text("max_image_preview", { enum: ["none", "standard", "large"] })
      .notNull()
      .default("large"),
    ogTitle: text("og_title"),
    ogDescription: text("og_description"),
    ogImage: text("og_image"),
    twitterCard: text("twitter_card", {
      enum: ["summary", "summary_large_image", "app", "player"],
    })
      .notNull()
      .default("summary_large_image"),
    schemaType: text("schema_type", { enum: ["Article", "NewsArticle", "BlogPosting"] })
      .notNull()
      .default("Article"),
    alternativeHeadline: text("alternative_headline"),
    aboutEntities: text("about_entities", { mode: "json" }).$type<string[]>().notNull().default([]),
    mentionsEntities: text("mentions_entities", { mode: "json" }).$type<string[]>().notNull().default([]),
    publisherName: text("publisher_name"),
    publisherLogo: text("publisher_logo"),
    contentType: text("content_type", {
      enum: ["blog", "report", "briefing", "release", "note"],
    })
      .notNull()
      .default("blog"),
    locale: text("locale").notNull().default("en-US"),
    translationGroupId: text("translation_group_id"),
    machineTranslated: integer("machine_translated", { mode: "boolean" }).notNull().default(false),
    disclosureType: text("disclosure_type", { enum: ["editorial", "press_release", "sponsored"] })
      .notNull()
      .default("editorial"),
    forwardLooking: integer("forward_looking", { mode: "boolean" }).notNull().default(false),
    jurisdictionRestrictions: text("jurisdiction_restrictions", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .default([]),
    authorId: text("author_id").notNull().default("owner"),
    reviewerId: text("reviewer_id"),
    approvedAt: integer("approved_at"),
    approvalNotes: text("approval_notes"),
    businessUnit: text("business_unit").notNull().default(""),
    region: text("region").notNull().default(""),
    createdAt: integer("created_at").notNull().$defaultFn(now),
    updatedAt: integer("updated_at").notNull().$defaultFn(now),
  },
  (table) => [index("articles_status_idx").on(table.status, table.publishedAt)],
);

export const projects = sqliteTable(
  "projects",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    category: text("category").notNull(),
    group: text("group", { enum: ["digital", "systems"] }).notNull().default("digital"),
    summary: text("summary").notNull().default(""),
    body: text("body").notNull().default(""),
    tags: text("tags", { mode: "json" }).$type<string[]>().notNull().default([]),
    art: text("art", { enum: ["dashboard", "network", "device"] }).notNull().default("dashboard"),
    coverUrl: text("cover_url"),
    coverAlt: text("cover_alt").notNull().default(""),
    status: text("status", { enum: ["draft", "scheduled", "published"] }).notNull().default("draft"),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    role: text("role").notNull().default(""),
    timeline: text("timeline").notNull().default(""),
    team: text("team").notNull().default(""),
    liveUrl: text("live_url"),
    repoUrl: text("repo_url"),
    facts: text("facts", { mode: "json" }).$type<{ label: string; value: string }[]>().notNull().default([]),
    outline: text("outline", { mode: "json" }).$type<{ label: string; value: string }[]>().notNull().default([]),
    systemPath: text("system_path", { mode: "json" }).$type<{ label: string; value: string }[]>().notNull().default([]),
    engineeringNotes: text("engineering_notes", { mode: "json" }).$type<{ label: string; value: string }[]>().notNull().default([]),
    isPlaceholder: integer("is_placeholder", { mode: "boolean" }).notNull().default(false),
    publishedAt: integer("published_at"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    createdAt: integer("created_at").notNull().$defaultFn(now),
    updatedAt: integer("updated_at").notNull().$defaultFn(now),
  },
  (table) => [index("projects_status_idx").on(table.status, table.sortOrder)],
);

export const resumeEntries = sqliteTable(
  "resume_entries",
  {
    id: text("id").primaryKey(),
    kind: text("kind", {
      enum: ["experience", "education", "skill-group", "credential"],
    }).notNull(),
    title: text("title").notNull(),
    organization: text("organization").notNull().default(""),
    location: text("location").notNull().default(""),
    startDate: text("start_date").notNull().default(""),
    endDate: text("end_date").notNull().default(""),
    current: integer("current", { mode: "boolean" }).notNull().default(false),
    description: text("description").notNull().default(""),
    bullets: text("bullets", { mode: "json" }).$type<string[]>().notNull().default([]),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at").notNull().$defaultFn(now),
    updatedAt: integer("updated_at").notNull().$defaultFn(now),
  },
  (table) => [index("resume_kind_idx").on(table.kind, table.sortOrder)],
);

export const media = sqliteTable(
  "media",
  {
    id: text("id").primaryKey(),
    key: text("key").notNull().unique(),
    url: text("url").notNull(),
    originalName: text("original_name").notNull(),
    mime: text("mime").notNull(),
    kind: text("kind", { enum: ["image", "pdf"] }).notNull(),
    size: integer("size").notNull(),
    width: integer("width"),
    height: integer("height"),
    alt: text("alt").notNull().default(""),
    createdAt: integer("created_at").notNull().$defaultFn(now),
  },
  (table) => [index("media_kind_idx").on(table.kind)],
);

export const messages = sqliteTable(
  "messages",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull().default(""),
    subject: text("subject").notNull().default(""),
    message: text("message").notNull(),
    read: integer("read", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at").notNull().$defaultFn(now),
  },
  (table) => [index("messages_read_idx").on(table.read, table.createdAt)],
);

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value", { mode: "json" }).$type<unknown>().notNull(),
  updatedAt: integer("updated_at").notNull().$defaultFn(now),
});

export const slugRedirects = sqliteTable(
  "slug_redirects",
  {
    kind: text("kind", { enum: ["article", "project"] }).notNull(),
    oldSlug: text("old_slug").notNull(),
    newSlug: text("new_slug").notNull(),
    createdAt: integer("created_at").notNull().$defaultFn(now),
  },
  (table) => [
    primaryKey({ columns: [table.kind, table.oldSlug] }),
    index("slug_redirects_new_idx").on(table.kind, table.newSlug),
  ],
);

export type UserRow = typeof users.$inferSelect;
export type AuthorRow = typeof authors.$inferSelect;
export type ArticleRow = typeof articles.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;
export type ResumeEntryRow = typeof resumeEntries.$inferSelect;
export type MediaRow = typeof media.$inferSelect;
export type MessageRow = typeof messages.$inferSelect;
