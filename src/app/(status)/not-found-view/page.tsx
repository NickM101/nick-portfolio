import type { Metadata } from "next";
import type { ReactElement } from "react";
import { NotFoundContent } from "@/components/not-found-content";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for could not be found.",
  robots: { index: false, follow: false },
};

/** Rendered by proxy.ts with a real 404 status when a content slug is missing or still a draft. */
export default function NotFoundViewPage(): ReactElement {
  return <NotFoundContent />;
}
