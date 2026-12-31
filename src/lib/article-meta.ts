import type { Article, ArticleAuthor, Profile } from "@/content/types";
import { absoluteUrl, getSiteUrl } from "@/lib/site";

export function articlePath(article: Pick<Article, "slug">): string {
  return `/writing/${article.slug}`;
}

/** Canonical URL: explicit override when valid, otherwise the public article path. */
export function articleCanonicalUrl(article: Pick<Article, "slug" | "canonicalUrl">): string {
  const override = article.canonicalUrl?.trim();
  return absoluteUrl(override || articlePath(article));
}

export function articleRobots(article: Article) {
  const directives = {
    index: article.robotsIndex,
    follow: article.robotsFollow,
    "max-image-preview": article.maxImagePreview,
    ...(article.maxSnippet !== null ? { "max-snippet": article.maxSnippet } : {}),
  };
  return {
    ...directives,
    googleBot: directives,
  };
}

function entityRef(entity: string) {
  const value = entity.trim();
  if (/^https?:\/\//i.test(value)) {
    return { "@type": "Thing", "@id": value, sameAs: value };
  }
  return { "@type": "Thing", identifier: value, name: value };
}

export function buildArticleJsonLd(article: Article, author: ArticleAuthor, profile: Profile) {
  const url = articleCanonicalUrl(article);
  const publisherName = article.publisherName?.trim() || author.name || `${profile.firstName} ${profile.lastName}`.trim();
  const publisherLogo = article.publisherLogo?.trim() || absoluteUrl("/icon.svg");
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": article.schemaType,
    headline: article.title,
    alternativeHeadline: article.alternativeHeadline?.trim() || undefined,
    description: article.seoDescription?.trim() || article.excerpt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: article.publishedAt ?? undefined,
    dateModified: article.updatedAt,
    inLanguage: article.locale,
    articleSection: article.topic,
    contentType: article.contentType,
    keywords: [...new Set([...article.tags, ...article.seoKeywords])].join(", ") || undefined,
    wordCount: article.body.trim().split(/\s+/).filter(Boolean).length || undefined,
    image: article.ogImage || article.coverUrl ? absoluteUrl(article.ogImage || article.coverUrl || "") : undefined,
    author: {
      "@type": "Person",
      "@id": `${articleCanonicalUrl(article)}#author`,
      name: author.name,
      url: author.url ?? absoluteUrl("/about"),
      description: author.bio || undefined,
      jobTitle: author.role || undefined,
      knowsAbout: author.credentials || undefined,
      sameAs: author.sameAs.length > 0 ? [...author.sameAs] : undefined,
    },
    publisher: {
      "@type": "Organization",
      name: publisherName,
      url: getSiteUrl(),
      logo: publisherLogo
        ? { "@type": "ImageObject", url: absoluteUrl(publisherLogo) }
        : undefined,
    },
    about: article.aboutEntities.length > 0 ? article.aboutEntities.map(entityRef) : undefined,
    mentions: article.mentionsEntities.length > 0 ? article.mentionsEntities.map(entityRef) : undefined,
    isAccessibleForFree: true,
  };
  return jsonLd;
}
