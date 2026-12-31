"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  BriefcaseBusiness,
  FileText,
  Gauge,
  Images,
  Inbox,
  LogOut,
  Menu,
  Settings2,
  X,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/admin/login/actions";

interface NavLink {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const LINKS: readonly NavLink[] = [
  { href: "/admin", label: "Dashboard", icon: Gauge, exact: true },
  { href: "/admin/writing", label: "Writing", icon: BookOpenText },
  { href: "/admin/work", label: "Work", icon: BriefcaseBusiness },
  { href: "/admin/resume", label: "Resume", icon: FileText },
  { href: "/admin/site", label: "Site content", icon: Settings2 },
  { href: "/admin/media", label: "Media", icon: Images },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
];

interface AdminNavProps {
  user: { name: string; email: string };
  unread: number;
}

export function AdminNav({ user, unread }: AdminNavProps): ReactElement {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean): boolean =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1">
      {LINKS.map((link) => {
        const Icon = link.icon;
        const active = isActive(link.href, link.exact);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active ? "bg-paper text-ink" : "text-paper/70 hover:bg-paper/10 hover:text-paper"
            }`}
          >
            <Icon size={17} aria-hidden />
            <span className="flex-1">{link.label}</span>
            {link.href === "/admin/messages" && unread > 0 ? (
              <span className="rounded-full bg-ember px-2 py-0.5 text-[0.65rem] font-semibold text-paper">{unread}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="space-y-3 border-t border-paper/10 pt-4">
      <div className="px-1">
        <p className="truncate text-sm font-medium text-paper">{user.name}</p>
        <p className="truncate text-xs text-paper/70">{user.email}</p>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex-1 rounded-full border border-paper/20 px-3 py-2 text-center text-xs text-paper/75 transition hover:border-paper/50 hover:text-paper"
        >
          View site
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full border border-paper/20 px-3 py-2 text-xs text-paper/75 transition hover:border-paper/50 hover:text-paper"
          >
            <LogOut size={13} aria-hidden /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-night p-5 text-paper lg:flex">
        <Link href="/admin" className="display mb-8 block px-2 text-3xl">
          {user.name.split(" ")[0]}
          <span className="text-ember-soft">.</span>
          <span className="label mt-1 block text-paper/70">Studio admin</span>
        </Link>
        {nav}
        <div className="mt-6">{footer}</div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur-md lg:hidden">
        <Link href="/admin" className="display text-2xl">
          {user.name.split(" ")[0]}
          <span className="text-ember">.</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          aria-expanded={open}
          className="grid size-10 place-items-center rounded-full border border-line"
        >
          <Menu size={18} aria-hidden />
        </button>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-night p-5 text-paper lg:hidden">
          <div className="mb-6 flex items-center justify-between">
            <span className="display text-2xl">
              {user.name.split(" ")[0]}
              <span className="text-ember-soft">.</span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close admin menu"
              className="grid size-10 place-items-center rounded-full border border-paper/20"
            >
              <X size={18} aria-hidden />
            </button>
          </div>
          {nav}
          <div className="mt-6">{footer}</div>
        </div>
      ) : null}
    </>
  );
}
