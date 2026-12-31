import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpenText, BriefcaseBusiness, FileText, Inbox, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { countArticles, listArticlesAdmin } from "@/lib/data/articles";
import { countProjects, listProjectsAdmin } from "@/lib/data/projects";
import { countUnreadMessages, listMessages } from "@/lib/data/messages";
import { AdminHeader, StatusBadge, adminButton, adminButtonGhost, adminCard } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

function formatDate(value: string | null): string {
  if (!value) return "Not set";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function AdminDashboard(): Promise<ReactElement> {
  await requireUser();
  const [articleCounts, projectCounts, unread, articles, projects, messages] = await Promise.all([
    countArticles(),
    countProjects(),
    countUnreadMessages(),
    listArticlesAdmin(),
    listProjectsAdmin(),
    listMessages(),
  ]);

  const stats = [
    { label: "Published articles", value: articleCounts.published, note: `${articleCounts.drafts} draft/scheduled`, href: "/admin/writing", icon: BookOpenText },
    { label: "Published projects", value: projectCounts.published, note: `${projectCounts.drafts} draft/scheduled`, href: "/admin/work", icon: BriefcaseBusiness },
    { label: "Unread messages", value: unread, note: `${messages.length} total`, href: "/admin/messages", icon: Inbox },
    { label: "Resume", value: "Edit", note: "Entries + PDF", href: "/admin/resume", icon: FileText },
  ];

  return (
    <>
      <AdminHeader
        eyebrow="Overview"
        title="Your studio."
        description="Publish writing and case studies, keep your CV current and see what people are sending you."
        actions={
          <>
            <Link href="/admin/writing/new" className={adminButton}>
              <Plus size={15} aria-hidden /> New article
            </Link>
            <Link href="/admin/work/new" className={adminButtonGhost}>
              <Plus size={15} aria-hidden /> New project
            </Link>
          </>
        }
      />

      <section aria-label="At a glance" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className={`${adminCard} group transition hover:-translate-y-0.5 hover:border-ink/25`}>
              <div className="flex items-start justify-between">
                <p className="label text-muted">{stat.label}</p>
                <Icon size={17} aria-hidden className="text-ember" />
              </div>
              <p className="display mt-4 text-5xl">{stat.value}</p>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted">
                {stat.note}
                <ArrowUpRight size={13} aria-hidden className="opacity-0 transition group-hover:opacity-100" />
              </p>
            </Link>
          );
        })}
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className={adminCard} aria-labelledby="recent-writing">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="recent-writing" className="display text-2xl">Recent writing</h2>
            <Link href="/admin/writing" className="text-sm font-medium text-ember">View all</Link>
          </div>
          {articles.length === 0 ? (
            <p className="text-sm text-muted">No articles yet. Create your first one.</p>
          ) : (
            <ul className="divide-y divide-line">
              {articles.slice(0, 5).map((article) => (
                <li key={article.id}>
                  <Link href={`/admin/writing/${article.id}`} className="flex items-center gap-3 py-3.5 transition hover:text-ember">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{article.title}</span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {article.topic} · {formatDate(article.publishedAt)}
                      </span>
                    </span>
                    <StatusBadge status={article.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={adminCard} aria-labelledby="recent-work">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="recent-work" className="display text-2xl">Recent work</h2>
            <Link href="/admin/work" className="text-sm font-medium text-ember">View all</Link>
          </div>
          {projects.length === 0 ? (
            <p className="text-sm text-muted">No projects yet. Add your first case study.</p>
          ) : (
            <ul className="divide-y divide-line">
              {projects.slice(0, 5).map((project) => (
                <li key={project.id}>
                  <Link href={`/admin/work/${project.id}`} className="flex items-center gap-3 py-3.5 transition hover:text-ember">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{project.title}</span>
                      <span className="mt-0.5 block text-xs text-muted">
                        {project.category} · order {project.sortOrder}
                      </span>
                    </span>
                    <StatusBadge status={project.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className={`${adminCard} mt-6`} aria-labelledby="recent-messages">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="recent-messages" className="display text-2xl">Latest messages</h2>
          <Link href="/admin/messages" className="text-sm font-medium text-ember">Open inbox</Link>
        </div>
        {messages.length === 0 ? (
          <p className="text-sm text-muted">No messages yet. They will appear here when someone uses the contact form.</p>
        ) : (
          <ul className="divide-y divide-line">
            {messages.slice(0, 4).map((message) => (
              <li key={message.id}>
                <Link href="/admin/messages" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3 transition hover:text-ember">
                  <span className="font-medium">{message.name}</span>
                  <span className="text-sm text-muted">{message.subject || message.message.slice(0, 70)}</span>
                  {!message.read ? <span className="label ml-auto rounded-full bg-ember px-2 py-0.5 text-[0.6rem] text-paper">New</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
