"use client";

import type { ReactElement, ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingLabel,
  className,
  confirm,
}: {
  children: ReactNode;
  pendingLabel?: string;
  className: string;
  /** When set, ask for confirmation before submitting. */
  confirm?: string;
}): ReactElement {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={
        confirm
          ? (event) => {
              if (!window.confirm(confirm)) event.preventDefault();
            }
          : undefined
      }
    >
      {pending ? (pendingLabel ?? "Saving…") : children}
    </button>
  );
}
