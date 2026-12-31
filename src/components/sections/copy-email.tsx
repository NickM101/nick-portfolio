"use client";

import { useEffect, useState, type ReactElement } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";

type CopyState = "idle" | "copied" | "failed";

const LABEL: Record<CopyState, string> = {
  idle: "Copy",
  copied: "Copied",
  failed: "Press Ctrl+C",
};

interface CopyEmailProps {
  email: string;
  /** Surface the control sits on; the default keeps the original dark-footer styling. */
  tone?: "dark" | "light";
}

export function CopyEmail({ email, tone = "dark" }: CopyEmailProps): ReactElement {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const id = window.setTimeout(() => setState("idle"), 2200);
    return () => window.clearTimeout(id);
  }, [state]);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  const light = tone === "light";

  return (
    <div
      className={`flex w-full items-center justify-between gap-3 rounded-full border py-2 pr-2 pl-5 transition-colors focus-within:border-current/60 ${
        light ? "border-ink/15 text-ink hover:border-ink/40" : "border-paper/25 text-paper hover:border-paper/60"
      }`}
    >
      <span className="min-w-0 truncate text-left select-all">{email}</span>
      <button
        type="button"
        onClick={copy}
        className={`label inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-2 transition-colors ${
          light ? "bg-ink text-paper hover:bg-ember" : "bg-paper/10 text-paper hover:bg-paper/20"
        }`}
      >
        <span aria-live="polite" className="flex items-center gap-2">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={state}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2"
            >
              {state === "copied" ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
              {LABEL[state]}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    </div>
  );
}
