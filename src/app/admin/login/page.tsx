import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser, safeAdminNext } from "@/lib/auth";
import { AdminLaptopGate } from "@/components/admin/laptop-gate";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export const instant = false;

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[]; loggedOut?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps): Promise<ReactElement> {
  const user = await getCurrentUser();
  const params = await searchParams;
  const nextRaw = Array.isArray(params.next) ? params.next[0] : params.next;
  const next = safeAdminNext(nextRaw ?? "");
  if (user) redirect(next);

  const loggedOut = params.loggedOut === "1";

  return (
    <>
    <AdminLaptopGate />
    <main className="hidden min-h-svh bg-paper-deep lg:grid lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-night p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-ember/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-40 -left-20 size-[24rem] rounded-full bg-forest/50 blur-3xl" />
        <Link href="/" className="relative inline-flex items-center gap-2 text-sm text-paper/70 hover:text-paper">
          <ArrowLeft size={15} aria-hidden /> Back to site
        </Link>
        <div className="relative">
          <p className="label text-ember-soft">Portfolio studio</p>
          <h1 className="display mt-6 max-w-lg text-[clamp(3.5rem,6vw,5.5rem)]">
            Write it. Ship it. <em className="font-normal text-ember-soft">Keep it yours.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg text-paper/70">
            A private desk for publishing writing, case studies and your CV — without touching code.
          </p>
        </div>
        <p className="label relative text-paper/70">Nick Munene · Admin</p>
      </section>

      <section className="grid place-items-center px-5 py-16 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
              <ArrowLeft size={15} aria-hidden /> Back to site
            </Link>
          </div>
          <p className="label text-ember">Admin</p>
          <h2 className="display mt-3 text-5xl">Welcome back.</h2>
          <p className="mt-3 mb-8 text-muted">Sign in to manage your portfolio.</p>
          {loggedOut ? (
            <p className="mb-6 rounded-xl border border-forest/25 bg-forest/10 px-4 py-3 text-sm text-forest">
              You have been signed out.
            </p>
          ) : null}
          <LoginForm next={next} />
          <p className="mt-8 text-sm text-muted">
            Access is restricted to the site owner. There is no public sign-up.
          </p>
        </div>
      </section>
    </main>
    </>
  );
}
