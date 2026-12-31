import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { authors, type AuthorRow } from "@/db/schema";
import type { ArticleAuthor } from "@/content/types";
import { getStoredProfile } from "./settings";
import { absoluteUrl } from "@/lib/site";

export const OWNER_AUTHOR_ID = "owner";

function mapAuthor(row: AuthorRow): ArticleAuthor {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    bio: row.bio,
    credentials: row.credentials,
    url: row.url,
    sameAs: row.sameAs ?? [],
    verified: row.verified,
  };
}

/** The site profile acts as the verified default author. */
export async function getOwnerAuthor(): Promise<ArticleAuthor> {
  const profile = await getStoredProfile();
  const socials = profile.socials.map((social) => social.href).filter((href): href is string => Boolean(href));
  return {
    id: OWNER_AUTHOR_ID,
    name: `${profile.firstName} ${profile.lastName}`.trim(),
    role: profile.role,
    bio: profile.description,
    credentials: profile.yearsOfExperience,
    url: absoluteUrl("/about"),
    sameAs: socials,
    verified: true,
  };
}

export async function listAuthors(): Promise<ArticleAuthor[]> {
  const rows = await getDb().select().from(authors).orderBy(asc(authors.name));
  const owner = await getOwnerAuthor();
  const mapped = rows.filter((row) => row.id !== OWNER_AUTHOR_ID).map(mapAuthor);
  return [owner, ...mapped];
}

export async function resolveAuthor(authorId: string | null | undefined): Promise<ArticleAuthor> {
  const id = authorId?.trim() || OWNER_AUTHOR_ID;
  if (id !== OWNER_AUTHOR_ID) {
    const rows = await getDb().select().from(authors).where(eq(authors.id, id)).limit(1);
    if (rows[0]) return mapAuthor(rows[0]);
  }
  return getOwnerAuthor();
}
