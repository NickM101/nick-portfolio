import { getCurrentUser } from "@/lib/auth";
import {
  AiConfigError,
  auditArticle,
  generateArticleDraft,
  generateArticleMetadata,
  generateEditorSuggestion,
  translateArticle,
  type ArticleAiContext,
  type EditorSuggestionMode,
} from "@/lib/ai";

interface AiRequest {
  action?: string;
  targetLocale?: string;
  mode?: string;
  selection?: string;
  context?: Partial<ArticleAiContext>;
}

function cleanContext(raw: Partial<ArticleAiContext> | undefined): ArticleAiContext {
  return {
    title: typeof raw?.title === "string" ? raw.title : "",
    body: typeof raw?.body === "string" ? raw.body : "",
    excerpt: typeof raw?.excerpt === "string" ? raw.excerpt : "",
    topic: typeof raw?.topic === "string" ? raw.topic : "",
    notes: typeof raw?.notes === "string" ? raw.notes : "",
    tags: Array.isArray(raw?.tags) ? raw.tags.filter((tag): tag is string => typeof tag === "string") : [],
    locale: typeof raw?.locale === "string" ? raw.locale : "en-US",
    contentType: typeof raw?.contentType === "string" ? raw.contentType : "",
    disclosureType: typeof raw?.disclosureType === "string" ? raw.disclosureType : "",
    forwardLooking: Boolean(raw?.forwardLooking),
    canonicalUrl: typeof raw?.canonicalUrl === "string" ? raw.canonicalUrl : null,
    seoTitle: typeof raw?.seoTitle === "string" ? raw.seoTitle : null,
    seoDescription: typeof raw?.seoDescription === "string" ? raw.seoDescription : null,
    coverAlt: typeof raw?.coverAlt === "string" ? raw.coverAlt : "",
    hasCover: Boolean(raw?.hasCover),
  };
}

export async function POST(request: Request): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Sign in to use the writing assistant." }, { status: 401 });
  }

  let payload: AiRequest;
  try {
    payload = (await request.json()) as AiRequest;
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const context = cleanContext(payload.context);
  const titleReady = context.title.trim().length >= 3;
  if (payload.action === "draft") {
    // Drafting can start from just a title and brief notes, even with an empty body.
    if (!titleReady) {
      return Response.json({ error: "Add a title before asking the assistant to draft." }, { status: 400 });
    }
  } else if (!titleReady || context.body.trim().length < 20) {
    return Response.json(
      { error: "Add a title and some body content before asking the assistant." },
      { status: 400 },
    );
  }

  try {
    if (payload.action === "draft") {
      return Response.json({ result: await generateArticleDraft(context) });
    }
    if (payload.action === "metadata") {
      return Response.json({ result: await generateArticleMetadata(context) });
    }
    if (payload.action === "audit") {
      return Response.json({ result: await auditArticle(context) });
    }
    if (payload.action === "edit") {
      const mode = payload.mode;
      if (mode !== "continue" && mode !== "rewrite" && mode !== "shorten") {
        return Response.json({ error: "Unknown editor action." }, { status: 400 });
      }
      const selection = typeof payload.selection === "string" ? payload.selection : "";
      return Response.json({
        result: { text: await generateEditorSuggestion(context, mode as EditorSuggestionMode, selection) },
      });
    }
    if (payload.action === "translate") {
      const targetLocale = payload.targetLocale?.trim();
      if (!targetLocale || !/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(targetLocale)) {
        return Response.json({ error: "Enter a target locale like fr-FR." }, { status: 400 });
      }
      return Response.json({ result: await translateArticle(context, targetLocale) });
    }
    return Response.json({ error: "Unknown assistant action." }, { status: 400 });
  } catch (error) {
    if (error instanceof AiConfigError) {
      return Response.json({ error: error.message }, { status: 503 });
    }
    const message = error instanceof Error ? error.message : "The assistant could not complete that request.";
    console.error("Writing assistant failed", error);
    return Response.json({ error: message }, { status: 502 });
  }
}
