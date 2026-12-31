import type { Metadata } from "next";
import type { ReactElement } from "react";
import { getSiteContent } from "@/content";
import { Writing } from "@/components/sections/writing";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes and thinking on engineering, applied AI and connected systems.",
};

export default async function WritingPage(): Promise<ReactElement> {
  const { articles } = await getSiteContent();

  return (
    <div className="bg-paper-deep pt-18 md:pt-20">
      <Writing articles={articles} />
    </div>
  );
}
