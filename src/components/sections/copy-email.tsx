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

export function CopyEmail({ email }: { email: string }): ReactElement {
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

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy email address ${email}`}
      className="inline-flex items-center gap-4 rounded-full border border-paper/25 py-2 pr-2 pl-5 transition-colors hover:border-paper/60"
    >
      <span className="select-all">{email}</span>
      <span aria-live="polite" className="label flex items-center gap-2 overflow-hidden rounded-full bg-paper/10 px-3 py-2">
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
  );
}
