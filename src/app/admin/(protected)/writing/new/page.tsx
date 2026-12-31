import type { ReactElement } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listAuthors } from "@/lib/data/authors";
import { getPublicProfile } from "@/lib/data/settings";
import { AdminHeader } from "@/components/admin/ui";
import { ArticleForm } from "@/components/admin/article-form";

export const metadata: Metadata = { title: "New article" };

export default async function NewArticlePage(): Promise<ReactElement> {
  await requireUser();
  const [authors, profile] = await Promise.all([listAuthors(), getPublicProfile()]);
  return (
    <>
      <AdminHeader
        eyebrow="Writing"
        title="New article"
        description="Draft a new note. You can save it as a draft, schedule it, or publish it right away."
      />
      <ArticleForm authors={authors} profile={profile} />
    </>
  );
}
