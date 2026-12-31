import type { CSSProperties } from "react";

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const;

/** Sets the `--d` custom property read by the CSS entrance animations. */
export function delay(seconds: number): CSSProperties {
  return { "--d": `${seconds}s` } as CSSProperties;
}

export function pad(index: number): string {
  return String(index + 1).padStart(2, "0");
}
