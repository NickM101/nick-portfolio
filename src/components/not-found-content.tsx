import type { ReactElement } from "react";
import Link from "next/link";

export function NotFoundContent(): ReactElement {
  return (
    <main className="shell grid min-h-svh place-content-center gap-8 py-20 text-center">
      <p className="label text-ember">Error 404</p>
      <h1 className="display text-[clamp(4rem,14vw,10rem)]">
        Lost in the <em className="font-normal text-ember">wires.</em>
      </h1>
      <p className="mx-auto max-w-md text-lg text-muted">
        This page doesn’t exist or has moved. Try one of these instead.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-colors hover:bg-ember"
        >
          Home
        </Link>
        <Link
          href="/work"
          className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:border-ink hover:bg-card"
        >
          Work
        </Link>
        <Link
          href="/writing"
          className="rounded-full border border-line px-6 py-3 font-medium transition-colors hover:border-ink hover:bg-card"
        >
          Writing
        </Link>
      </div>
    </main>
  );
}
