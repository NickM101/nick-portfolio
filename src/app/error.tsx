"use client";

import type { ReactElement } from "react";
import { ErrorContent } from "@/components/error/error-content";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps): ReactElement {
  return <ErrorContent error={error} reset={reset} />;
}
