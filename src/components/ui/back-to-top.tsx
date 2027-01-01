"use client";

import type { ReactElement } from "react";
import { ArrowUp } from "lucide-react";

interface BackToTopProps {
  /** "dark" sits on the night footer; "light" sits on paper surfaces. */
  tone?: "dark" | "light";
}

/** Scrolls the current page back to the top; respects the CSS scroll-behavior setting. */
export function BackToTop({ tone = "dark" }: BackToTopProps): ReactElement {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0 })}
      className={`group inline-flex min-h-11 items-center gap-2 rounded-full border px-4 transition-colors ${
        tone === "light"
          ? "border-ink/20 text-muted hover:border-ink/50 hover:text-ink"
          : "border-paper/25 hover:border-paper/60 hover:text-paper"
      }`}
    >
      Back to top
      <ArrowUp size={14} aria-hidden className="transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5" />
    </button>
  );
}
