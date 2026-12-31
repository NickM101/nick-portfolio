import type { ReactElement, ReactNode } from "react";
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
      <Header nav={nav} profile={profile} />
      <main id="main">{children}</main>
      <Footer profile={profile} nav={nav} scene={scene} projects={projects} />
    </>
  );
}
