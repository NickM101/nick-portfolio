import { z } from "zod";

/** Cached in-process OpenCode host. Lazily created so the app boots without the SDK. */
type OpenCodeHost = Awaited<ReturnType<typeof import("@opencode/sdk").OpenCode.create>>;
const globalHost = globalThis as unknown as { __nmOpenCodeHost?: Promise<OpenCodeHost> };

export class AiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiConfigError";
  }
}

function parseModelRef(value: string | undefined): { providerID: string; id: string; variant?: string } | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const [withoutVariant, variant] = trimmed.split("#");
  const slash = withoutVariant.indexOf("/");
  if (slash <= 0 || slash === withoutVariant.length - 1) {
    throw new AiConfigError("OPENCODE_MODEL must use the provider/model format, e.g. openai/gpt-5-mini.");
  }
  return {
    providerID: withoutVariant.slice(0, slash),
    id: withoutVariant.slice(slash + 1),
    ...(variant ? { variant } : {}),
  };
}

async function getHost(): Promise<OpenCodeHost> {
  if (!globalHost.__nmOpenCodeHost) {
    globalHost.__nmOpenCodeHost = (async () => {
      const { OpenCode } = await import("@opencode/sdk");
      const configContent = process.env.OPENCODE_CONFIG_CONTENT?.trim();
      const configFile = process.env.OPENCODE_CONFIG_FILE?.trim();
      const databasePath = process.env.OPENCODE_DATABASE_PATH?.trim();
      return OpenCode.create({
        ...(databasePath ? { database: { path: databasePath } } : {}),
        ...(configContent ? { config: { content: configContent, project: false } } : {}),
        ...(configFile ? { config: { file: configFile, project: false } } : {}),
        log: { level: "error", emit: (entry: { message: string }) => console.error("[opencode]", entry.message) },
      });
    })().catch((error) => {
      globalHost.__nmOpenCodeHost = undefined;
      throw error;
    });
  }
  return globalHost.__nmOpenCodeHost;
}

/** Runs a single text generation through the embedded OpenCode host. */
export async function generateText(prompt: string): Promise<string> {
  const model = parseModelRef(process.env.OPENCODE_MODEL);
  let host: OpenCodeHost;
  try {
    host = await getHost();
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    throw new AiConfigError(`The embedded OpenCode host could not start: ${detail}`);
  }
  try {
    const result = await host.experimental.generate.text({ prompt, model });
    return result.text.trim();
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    if (/model|provider|credential|auth|api key/i.test(detail)) {
      throw new AiConfigError(
        `No OpenCode model is configured (${detail}). Set OPENCODE_MODEL and provider credentials, then try again.`,
      );
    }
    throw new Error(`OpenCode generation failed: ${detail}`);
  }
}

function extractJson(text: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const candidate = fenced ? fenced[1]! : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("The model did not return JSON.");
  try {
    return JSON.parse(candidate.slice(start, end + 1));
  } catch {
    throw new Error("The model returned invalid JSON. Try again.");
  }
}

export const articleMetadataSchema = z.object({
  topic: z.string().trim().min(2).max(60),
  slug: z.string().trim().max(100),
  excerpt: z.string().trim().min(10).max(400),
  tags: z.array(z.string().trim().min(1).max(40)).max(12),
  seoTitle: z.string().trim().max(70),
  seoDescription: z.string().trim().max(180),
  coverAlt: z.string().trim().max(240),
  contentType: z.enum(["blog", "report", "briefing", "release", "note"]),
  schemaType: z.enum(["Article", "NewsArticle", "BlogPosting"]),
  alternativeHeadline: z.string().trim().max(140).optional().default(""),
});

export type ArticleMetadataResult = z.infer<typeof articleMetadataSchema>;

export const articleAuditSchema = z.object({
  score: z.number().min(0).max(100),
  summary: z.string().trim().max(500),
  issues: z
    .array(
      z.object({
        field: z.string().trim().max(80),
        severity: z.enum(["info", "warning", "error"]),
        message: z.string().trim().max(400),
        suggestion: z.string().trim().max(400).optional().default(""),
      }),
    )
    .max(20),
});

export type ArticleAuditResult = z.infer<typeof articleAuditSchema>;

export const articleTranslationSchema = z.object({
  title: z.string().trim().min(1).max(140),
  excerpt: z.string().trim().min(1).max(400),
  body: z.string().trim().min(1),
  seoTitle: z.string().trim().max(70).optional().default(""),
  seoDescription: z.string().trim().max(180).optional().default(""),
});

export type ArticleTranslationResult = z.infer<typeof articleTranslationSchema>;

export interface ArticleAiContext {
  title: string;
  body: string;
  excerpt?: string;
  topic?: string;
  notes?: string;
  tags?: string[];
  locale?: string;
  contentType?: string;
  disclosureType?: string;
  forwardLooking?: boolean;
  canonicalUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  coverAlt?: string;
  hasCover?: boolean;
}

const JSON_ONLY = "Return ONLY a valid JSON object, with no Markdown fence, preamble or commentary.";

export async function generateArticleMetadata(context: ArticleAiContext): Promise<ArticleMetadataResult> {
  const prompt = `You are an editorial assistant for a personal engineering portfolio written in a thoughtful, direct, practical voice.

From the article title and body below, generate concise publishing metadata.

Requirements:
- topic: 2-60 chars, the primary subject area.
- slug: lowercase kebab-case, 2-100 chars, derived from the title.
- excerpt: 120-280 chars, a compelling summary grounded only in the body.
- tags: 3-8 short topical tags.
- seoTitle: at most 60 chars, distinct from or refining the headline.
- seoDescription: 140-160 chars, accurate and inviting.
- coverAlt: descriptive alt text for the cover image (empty string if no cover image).
- contentType: one of blog, report, briefing, release, note.
- schemaType: one of Article, NewsArticle, BlogPosting.
- alternativeHeadline: optional shorter alternative, or empty string.

Title: ${context.title}
Current excerpt: ${context.excerpt ?? ""}
Cover image present: ${context.hasCover ? "yes" : "no"}

Body:
"""
${context.body.slice(0, 12000)}
"""

${JSON_ONLY}`;
  return articleMetadataSchema.parse(extractJson(await generateText(prompt)));
}

export async function auditArticle(context: ArticleAiContext): Promise<ArticleAuditResult> {
  const prompt = `You are an editorial, SEO and compliance reviewer for a corporate-grade publishing workflow.

Audit the article fields below. Check:
- SEO: title length, meta description length, keyword focus, excerpt quality, canonical/locale basics.
- Accessibility: alt text quality when a cover image exists, heading structure in the body.
- Compliance: disclosure clarity for press releases/sponsored content, forward-looking statement caution, missing reviewer/approval details, jurisdiction restrictions.
- Editorial quality: clarity, structure, unsupported claims and calls to action.

Scoring: 0-100, where 90+ means ready to publish. List concrete issues with field, severity (info/warning/error), message and suggestion. Keep it concise.

Title: ${context.title}
Topic: ${context.topic ?? ""}
Tags: ${(context.tags ?? []).join(", ")}
Excerpt: ${context.excerpt ?? ""}
SEO title: ${context.seoTitle ?? ""}
SEO description: ${context.seoDescription ?? ""}
Canonical: ${context.canonicalUrl ?? ""}
Locale: ${context.locale ?? ""}
Content type: ${context.contentType ?? ""}
Disclosure: ${context.disclosureType ?? ""}
Forward-looking: ${context.forwardLooking ? "yes" : "no"}
Cover image present: ${context.hasCover ? "yes" : "no"}
Cover alt: ${context.coverAlt ?? ""}

Body:
"""
${context.body.slice(0, 12000)}
"""

${JSON_ONLY}`
  return articleAuditSchema.parse(extractJson(await generateText(prompt)));
}

export async function translateArticle(
  context: ArticleAiContext,
  targetLocale: string,
): Promise<ArticleTranslationResult> {
  const prompt = `Translate the article below into the locale "${targetLocale}". Preserve Markdown structure, code blocks, links, headings and technical terms. Keep the title, excerpt, body, SEO title and SEO description faithful to the original tone. Return the translated fields only.

Title: ${context.title}
Excerpt: ${context.excerpt ?? ""}
SEO title: ${context.seoTitle ?? ""}
SEO description: ${context.seoDescription ?? ""}

Body:
"""
${context.body.slice(0, 14000)}
"""

${JSON_ONLY}`
  return articleTranslationSchema.parse(extractJson(await generateText(prompt)));
}

export const articleBodyDraftSchema = z.object({
  body: z.string().trim().min(20),
});

export type ArticleBodyDraftResult = z.infer<typeof articleBodyDraftSchema>;

function stripWholeCodeFence(text: string): string {
  return text
    .replace(/^```(?:markdown|md)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export async function generateArticleDraft(context: ArticleAiContext): Promise<ArticleBodyDraftResult> {
  const prompt = `You are an editorial writing assistant for a thoughtful, direct engineering portfolio.

Draft a complete article body in Markdown from the brief below. It is fine if the existing draft is empty.

Requirements:
- Start with a short introductory paragraph; do not repeat the title as an H1.
- Use ## section headings, short paragraphs, concrete examples, and code blocks or tables where useful.
- Typically 500-900 words unless the notes clearly suggest a shorter piece.
- Ground the draft in the title, topic, excerpt, tags and notes. Do not invent specific facts, metrics or quotes that are not implied by the brief.
- If an existing draft is present, use it as source material and improve or complete it consistently rather than discarding its points.
- Return ONLY the Markdown body, with no preamble, explanation or code fence around the whole answer.

Title: ${context.title}
Topic: ${context.topic ?? ""}
Excerpt: ${context.excerpt ?? ""}
Tags: ${(context.tags ?? []).join(", ")}
Content type: ${context.contentType ?? "blog"}
Outline / notes:
"""
${(context.notes ?? "").slice(0, 6000)}
"""

Existing draft body (may be empty):
"""
${context.body.slice(0, 12000)}
"""`;
  const result = await generateText(prompt);
  return articleBodyDraftSchema.parse({ body: stripWholeCodeFence(result) });
}

export const editorSuggestionSchema = z.object({
  text: z.string().trim().min(1),
});

export type EditorSuggestionMode = "continue" | "rewrite" | "shorten";

export async function generateEditorSuggestion(
  context: ArticleAiContext,
  mode: EditorSuggestionMode,
  selection: string,
): Promise<string> {
  const modeInstruction =
    mode === "continue"
      ? `Continue the article naturally from where the text ends. Write 1-2 Markdown paragraphs that fit the existing voice and argument. Do not repeat what is already written. Return only the new Markdown text.`
      : mode === "rewrite"
        ? `Rewrite the selected Markdown passage to improve clarity, flow and precision while preserving its meaning, voice and Markdown formatting. Return only the rewritten Markdown text.`
        : `Shorten the selected Markdown passage while preserving its key points and Markdown formatting. Return only the shortened Markdown text.`;
  const prompt = `You are an editorial writing assistant for a thoughtful engineering portfolio.

Article title: ${context.title}
Article body so far:
"""
${context.body.slice(0, 12000)}
"""

${selection.trim() ? `Selected passage:\n"""\n${selection.slice(0, 8000)}\n"""\n` : ""}

${modeInstruction}
Return only the resulting Markdown text with no preamble, explanation or code fence around the whole answer.`;
  const result = await generateText(prompt);
  const cleaned = stripWholeCodeFence(result);
  return editorSuggestionSchema.parse({ text: cleaned }).text;
}
