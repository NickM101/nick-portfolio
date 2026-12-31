"use client";

import type { ReactElement } from "react";
import { Printer } from "lucide-react";

export function PrintButton({ className }: { className?: string }): ReactElement {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      <Printer size={16} aria-hidden />
      Print / save as PDF
    </button>
  );
}
