import type { ReactElement } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listArticlesAdmin } from "@/lib/data/articles";
import {
  AdminHeader,
  EmptyState,
  FormMessage,
  StatusBadge,
  adminButton,
  adminButtonGhost,
  adminCard,
} from "@/components/admin/ui";

export const metadata = { title: "Writing" };

type Filter = "all" | "published" | "drafts";

function resolveFilter(value: string | undefined): Filter {
  if (value === "published" || value === "drafts") return value;
  return "all";
}

function formatDate(value: string | null): string {
  if (!value) return "Not set";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function AdminWritingPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; deleted?: string }>;
}): Promise<ReactElement> {
  await requireUser();
  const params = await searchParams;
  const filter = resolveFilter(params.filter);
  const allArticles = await listArticlesAdmin();

  const publishedCount = allArticles.filter((article) => article.status === "published").length;
  const draftCount = allArticles.length - publishedCount;
  const articles = allArticles.filter((article) => {
    if (filter === "published") return article.status === "published";
    if (filter === "drafts") return article.status !== "published";
    return true;
  });

  const tabs: { key: Filter; label: string; count: number; href: string }[] = [
    { key: "all", label: "All", count: allArticles.length, href: "/admin/writing" },
    { key: "published", label: "Published", count: publishedCount, href: "/admin/writing?filter=published" },
    { key: "drafts", label: "Drafts", count: draftCount, href: "/admin/writing?filter=drafts" },
  ];

  return (
    <>
      <AdminHeader
        eyebrow="Writing"
        title="Articles & notes"
        description="Long-form notes on design, systems and the craft of building software."
        actions={
          <Link href="/admin/writing/new" className={adminButton}>
            <Plus size={15} aria-hidden /> New article
          </Link>
        }
      />

      {params.deleted === "1" ? (
        <div className="mb-5">
          <FormMessage success="Article deleted." />
        </div>
      ) : null}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={filter === tab.key ? "page" : undefined}
            className={filter === tab.key ? adminButton : adminButtonGhost}
          >
            {tab.label}
            <span className={`text-xs ${filter === tab.key ? "text-paper/70" : "text-muted"}`}>{tab.count}</span>
          </Link>
        ))}
      </div>

      {allArticles.length === 0 ? (
        <EmptyState
          title="No articles yet"
          description="Publish your first note. Drafts stay private until you set them live."
          action={
            <Link href="/admin/writing/new" className={adminButton}>
              <Plus size={15} aria-hidden /> New article
            </Link>
          }
        />
      ) : articles.length === 0 ? (
        <EmptyState
          title="Nothing here"
          description={`No ${filter === "published" ? "published" : "draft"} articles right now.`}
          action={
            <Link href="/admin/writing" className={adminButtonGhost}>
              View all articles
            </Link>
          }
        />
      ) : (
        <section className={adminCard} aria-label="Articles">
          <div className="hidden grid-cols-[minmax(0,1fr)_9rem_8rem_7rem_6.5rem_10rem] gap-3 border-b border-line pb-3 text-xs text-muted lg:grid">
            <span className="label">Title</span>
            <span className="label">Status</span>
            <span className="label">Topic</span>
            <span className="label">Group</span>
            <span className="label">Updated</span>
            <span className="label text-right">Actions</span>
          </div>
          <ul className="divide-y divide-line">
            {articles.map((article) => (
              <li
                key={article.id}
                className="flex flex-col gap-3 py-4 lg:grid lg:grid-cols-[minmax(0,1fr)_9rem_8rem_7rem_6.5rem_10rem] lg:items-center lg:gap-3"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/writing/${article.id}`}
                    className="block truncate font-medium transition hover:text-ember"
                  >
                    {article.title}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted">/{article.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={article.workflowState} />
                </div>
                <div className="text-sm text-muted">{article.topic}</div>
                <div className="text-sm text-muted">{article.group}</div>
                <div className="text-sm text-muted">{formatDate(article.updatedAt)}</div>
                <div className="flex items-center gap-2 lg:justify-end">
                  <Link href={`/admin/writing/${article.id}`} className={adminButtonGhost}>
                    <Pencil size={13} aria-hidden /> Edit
                  </Link>
                  {article.status === "published" ? (
                    <Link
                      href={`/writing/${article.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className={adminButtonGhost}
                      aria-label={`View ${article.title} live`}
                    >
                      <Eye size={13} aria-hidden /> View
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
