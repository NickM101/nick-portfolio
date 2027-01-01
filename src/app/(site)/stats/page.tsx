import type { Metadata } from "next";
import type { ReactElement } from "react";
import { getSiteContent, getSiteStats } from "@/content";
import { Stats } from "@/components/sections/stats";

export const metadata: Metadata = {
  title: "Stats",
  description: "The numbers behind Nick Munene's site: notes published, words written, reading time and publishing activity.",
};

export default async function StatsPage(): Promise<ReactElement> {
  const [stats, { profile }] = await Promise.all([getSiteStats(), getSiteContent()]);

  return (
    <div className="bg-paper-deep">
      <Stats stats={stats} firstName={profile.firstName} />
    </div>
  );
}
