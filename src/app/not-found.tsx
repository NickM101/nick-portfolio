import type { Metadata } from "next";
import type { ReactElement } from "react";
import { NotFoundContent } from "@/components/not-found-content";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for could not be found.",
};

export default function NotFound(): ReactElement {
  return <NotFoundContent />;
}
