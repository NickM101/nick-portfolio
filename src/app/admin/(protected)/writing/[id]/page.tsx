import type { ReactElement } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getArticleById } from "@/lib/data/articles";
import { listAuthors } from "@/lib/data/authors";
import { getPublicProfile } from "@/lib/data/settings";
import { AdminHeader } from "@/components/admin/ui";
import { ArticleForm } from "@/components/admin/article-form";

interface EditArticlePageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}

// Static metadata: never read draft content before the layout's auth check has run.
export const metadata: Metadata = { title: "Edit article" };

export default async function EditArticlePage({ params, searchParams }: EditArticlePageProps): Promise<ReactElement> {
  await requireUser();
  const { id } = await params;
  const { saved } = await searchParams;
  const [article, authors, profile] = await Promise.all([getArticleById(id), listAuthors(), getPublicProfile()]);
  if (!article) notFound();

  return (
    <>
      <AdminHeader
        eyebrow="Writing"
        title="Edit article"
        description={`Last updated ${new Date(article.updatedAt).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}.`}
      />
      <ArticleForm article={article} saved={saved === "1"} authors={authors} profile={profile} />
    </>
  );
}
