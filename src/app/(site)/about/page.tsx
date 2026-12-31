import type { Metadata } from "next";
import type { ReactElement } from "react";
import { getSiteContent } from "@/content";
import { About } from "@/components/sections/about";

export const metadata: Metadata = {
  title: "About",
  description: "Who Nick Munene is, how he works and the tools he reaches for.",
};

export default async function AboutPage(): Promise<ReactElement> {
  const { about, profile } = await getSiteContent();

  return (
    <div className="bg-paper-deep pt-18">
      <About about={about} profile={profile} />
    </div>
  );
}
