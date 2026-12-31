import type { Metadata } from "next";
import type { ReactElement } from "react";
import { getSiteContent } from "@/content";
import { Expertise } from "@/components/sections/expertise";

export const metadata: Metadata = {
  title: "Expertise",
  description: "Software engineering, applied AI, embedded systems and technical consulting — the disciplines Nick Munene works across.",
};

export default async function ExpertisePage(): Promise<ReactElement> {
  const { groups } = await getSiteContent();

  return (
    <div className="pt-18 md:pt-20">
      <Expertise groups={groups} />
    </div>
  );
}
