"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { Check, Link2 } from "lucide-react";

interface ShareButtonProps {
  /** "dark" sits on the night/cover hero; "light" sits on paper surfaces. */
  tone?: "light" | "dark";
}

/** Copies the current article URL, with a short confirmation state. */
export function ShareButton({ tone = "light" }: ShareButtonProps): ReactElement {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const copy = async (): Promise<void> => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement("input");
        input.value = url;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setCopied(true);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={`label inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 transition-colors ${
        tone === "dark"
          ? "border-paper/35 bg-paper/10 text-paper/85 backdrop-blur-sm hover:border-paper/70 hover:text-paper"
          : "border-line bg-card text-muted hover:border-ink/30 hover:text-ink"
      }`}
    >
      {copied ? <Check size={13} aria-hidden /> : <Link2 size={13} aria-hidden />}
      <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
    </button>
  );
}
