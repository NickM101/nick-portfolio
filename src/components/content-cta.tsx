import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Roll } from "./ui/roll";

interface ContentCtaProps {
  backHref: string;
  backLabel: string;
  message: string;
}

/** Shared closing band for article and case-study pages. */
export function ContentCta({ backHref, backLabel, message }: ContentCtaProps): ReactElement {
  return (
    <div className="mt-14 flex flex-col gap-8 border-t border-line pt-8 md:mt-16 lg:flex-row lg:items-center lg:justify-between">
      <Link href={backHref} className="group inline-flex items-center gap-3 self-start font-medium whitespace-nowrap">
        <span className="grid size-10 place-items-center rounded-full border border-current/30 transition-transform duration-500 ease-out-expo group-hover:-translate-x-1">
          <ArrowLeft size={18} aria-hidden />
        </span>
        <Roll>{backLabel}</Roll>
      </Link>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <p className="max-w-xs leading-relaxed text-muted">{message}</p>
        <Link
          href="/contact"
          className="group inline-flex items-center gap-3 self-start rounded-full bg-ink px-5 py-3 font-medium text-paper transition-colors duration-300 hover:bg-ember"
        >
          <Roll>Start a conversation</Roll>
          <ArrowUpRight
            size={18}
            aria-hidden
            className="transition-transform duration-500 ease-out-expo group-hover:rotate-45"
          />
        </Link>
      </div>
    </div>
  );
}
