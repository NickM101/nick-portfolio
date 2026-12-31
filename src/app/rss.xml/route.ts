import { cacheLife, cacheTag } from "next/cache";
import { listPublishedArticles } from "@/lib/data/articles";
import { getPublicProfile } from "@/lib/data/settings";
import { absoluteUrl, getSiteUrl } from "@/lib/site";

const RSS_CACHE_HEADERS = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function getRssFeed(): Promise<string> {
  "use cache";
  cacheTag("content");
  cacheLife("minutes");

  const [profile, articles] = await Promise.all([getPublicProfile(), listPublishedArticles()]);
  const siteUrl = getSiteUrl();
  const name = `${profile.firstName} ${profile.lastName}`.trim();
  const feedTitle = `${name} — Writing`;
  const feedDescription = `Notes on software engineering, applied AI and connected systems by ${name}.`;
  const author = `${profile.email} (${name})`;

  const items = articles
    .map((article) => {
      const link = absoluteUrl(`/writing/${article.slug}`);
      const published = new Date(article.publishedAt ?? article.createdAt);
      const description = article.seoDescription ?? article.excerpt;
      return [
        "    <item>",
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${published.toUTCString()}</pubDate>`,
        `      <description>${escapeXml(description)}</description>`,
        `      <author>${escapeXml(author)}</author>`,
        ...(article.topic ? [`      <category>${escapeXml(article.topic)}</category>`] : []),
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(feedTitle)}</title>`,
    `    <link>${escapeXml(siteUrl)}</link>`,
    `    <description>${escapeXml(feedDescription)}</description>`,
    "    <language>en</language>",
    `    <atom:link href="${escapeXml(absoluteUrl("/rss.xml"))}" rel="self" type="application/rss+xml" />`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}

export async function GET(): Promise<Response> {
  const xml = await getRssFeed();
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": RSS_CACHE_HEADERS,
    },
  });
}
