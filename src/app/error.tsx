"use client";

import type { ReactElement } from "react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ reset }: ErrorPageProps): ReactElement {
  return (
    <main className="shell grid min-h-svh place-content-center gap-6 text-center">
      <h1 className="display text-6xl">Something broke.</h1>
      <p className="text-muted">This page failed to load.</p>
      <button
        type="button"
        onClick={reset}
        className="mx-auto rounded-full bg-ink px-6 py-3 text-paper"
      >
        Try again
      </button>
    </main>
  );
}
