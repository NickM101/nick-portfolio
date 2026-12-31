import type { ReactElement, ReactNode } from "react";
import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { countUnreadMessages } from "@/lib/data/messages";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminLaptopGate } from "@/components/admin/laptop-gate";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Admin" },
  robots: { index: false, follow: false },
};

/** Admin reads cookies and live data on every request, so navigation is allowed to wait for the server. */
export const instant = false;

export default async function AdminProtectedLayout({ children }: { children: ReactNode }): Promise<ReactElement> {
  const user = await requireUser();
  const unread = await countUnreadMessages();

  return (
    <div className="min-h-svh bg-paper-deep text-ink">
      <AdminLaptopGate />
      <div className="hidden lg:pl-64 lg:block">
        <AdminNav user={{ name: user.name, email: user.email }} unread={unread} />
        <main className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-8 lg:py-3">{children}</main>
      </div>
    </div>
  );
}
