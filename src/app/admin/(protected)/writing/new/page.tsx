import type { ReactElement } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listAuthors } from "@/lib/data/authors";
import { getPublicProfile } from "@/lib/data/settings";
import { ArticleForm } from "@/components/admin/article-form";

export const metadata: Metadata = { title: "New article" };

export default async function NewArticlePage(): Promise<ReactElement> {
  await requireUser();
  const [authors, profile] = await Promise.all([listAuthors(), getPublicProfile()]);
  return (
    <ArticleForm
      authors={authors}
      profile={profile}
      pageEyebrow="Writing"
      pageTitle="New article"
      pageSubtitle="Draft a new note. Save it as a draft, schedule it, or publish right away."
    />
  );
}
