import { Suspense, type ReactElement, type ReactNode } from "react";
import { getSiteContent } from "@/content";
import { Header } from "@/components/header";
import { Footer } from "@/components/sections/footer";

export default async function SiteLayout({ children }: { children: ReactNode }): Promise<ReactElement> {
  const { profile, nav, scene, projects } = await getSiteContent();

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {/* The header reads usePathname(); suspending it lets new detail slugs stream in on first visit. */}
      <Suspense fallback={<div aria-hidden className="fixed inset-x-0 top-0 z-50 h-18" />}>
        <Header nav={nav} profile={profile} />
      </Suspense>
      <main id="main">{children}</main>
      <Footer profile={profile} nav={nav} scene={scene} projects={projects} />
    </>
  );
}
