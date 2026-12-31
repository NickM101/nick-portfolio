import type { ReactElement } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listProjectsAdmin } from "@/lib/data/projects";
import {
  AdminHeader,
  EmptyState,
  FormMessage,
  StatusBadge,
  adminButton,
  adminButtonGhost,
  adminCard,
} from "@/components/admin/ui";

export const metadata = { title: "Work" };

type Filter = "all" | "published" | "drafts";

function resolveFilter(value: string | undefined): Filter {
  if (value === "published" || value === "drafts") return value;
  return "all";
}

function formatDate(value: string | null): string {
  if (!value) return "Not set";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const ROW_GRID =
  "xl:grid xl:grid-cols-[3rem_minmax(0,1fr)_8rem_7.5rem_6rem_5rem_6.5rem_auto] xl:items-center xl:gap-3";

export default async function AdminWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; deleted?: string }>;
}): Promise<ReactElement> {
  await requireUser();
  const params = await searchParams;
  const filter = resolveFilter(params.filter);
  const allProjects = await listProjectsAdmin();

  const publishedCount = allProjects.filter((project) => project.status === "published").length;
  const draftCount = allProjects.length - publishedCount;
  const projects = allProjects.filter((project) => {
    if (filter === "published") return project.status === "published";
    if (filter === "drafts") return project.status !== "published";
    return true;
  });

  const tabs: { key: Filter; label: string; count: number; href: string }[] = [
    { key: "all", label: "All", count: allProjects.length, href: "/admin/work" },
    { key: "published", label: "Published", count: publishedCount, href: "/admin/work?filter=published" },
    { key: "drafts", label: "Drafts", count: draftCount, href: "/admin/work?filter=drafts" },
  ];

  return (
    <>
      <AdminHeader
        eyebrow="Work"
        title="Projects & case studies"
        description="Selected projects across digital products and systems work."
        actions={
          <Link href="/admin/work/new" className={adminButton}>
            <Plus size={15} aria-hidden /> New project
          </Link>
        }
      />

      {params.deleted === "1" ? (
        <div className="mb-5">
          <FormMessage success="Project deleted." />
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

      {allProjects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Add your first case study. Drafts stay private until you set them live."
          action={
            <Link href="/admin/work/new" className={adminButton}>
              <Plus size={15} aria-hidden /> New project
            </Link>
          }
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title="Nothing here"
          description={`No ${filter === "published" ? "published" : "draft"} projects right now.`}
          action={
            <Link href="/admin/work" className={adminButtonGhost}>
              View all projects
            </Link>
          }
        />
      ) : (
        <section className={adminCard} aria-label="Projects">
          <div className={`hidden border-b border-line pb-3 text-xs text-muted ${ROW_GRID}`}>
            <span className="label">Order</span>
            <span className="label">Title</span>
            <span className="label">Status</span>
            <span className="label">Category</span>
            <span className="label">Group</span>
            <span className="label">Featured</span>
            <span className="label">Updated</span>
            <span className="label text-right">Actions</span>
          </div>
          <ul className="divide-y divide-line">
            {projects.map((project) => (
              <li key={project.id} className={`flex flex-col gap-3 py-4 ${ROW_GRID}`}>
                <div className="font-mono text-sm text-muted">{project.sortOrder}</div>
                <div className="min-w-0">
                  <Link
                    href={`/admin/work/${project.id}`}
                    className="block truncate font-medium transition hover:text-ember"
                  >
                    {project.title}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-muted">/{project.slug}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={project.status} />
                </div>
                <div className="text-sm text-muted">{project.category}</div>
                <div className="text-sm text-muted">{project.group}</div>
                <div className="text-sm">
                  {project.featured ? (
                    <span className="label rounded-full border border-ember/25 bg-ember/10 px-2.5 py-1 text-[0.62rem] text-ember">
                      Featured
                    </span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </div>
                <div className="text-sm text-muted">{formatDate(project.updatedAt)}</div>
                <div className="flex items-center gap-2 xl:justify-end">
                  <Link href={`/admin/work/${project.id}`} className={adminButtonGhost}>
                    <Pencil size={13} aria-hidden /> Edit
                  </Link>
                  {project.status === "published" ? (
                    <Link
                      href={`/work/${project.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className={adminButtonGhost}
                      aria-label={`View ${project.title} live`}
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
