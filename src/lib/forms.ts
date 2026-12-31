import type { ZodError } from "zod";

export interface ActionState {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
}

export const initialActionState: ActionState = {};

export function zodFieldErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function formBool(formData: FormData, key: string): boolean {
  return formData.get(key) === "on" || formData.get(key) === "true" || formData.get(key) === "1";
}

export function formInt(formData: FormData, key: string, fallback = 0): number {
  const parsed = Number.parseInt(formString(formData, key), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** Splits a comma- or newline-separated field into unique trimmed values. */
export function splitList(value: string): string[] {
  const seen = new Set<string>();
  const items: string[] = [];
  for (const raw of value.split(/[,\n]/)) {
    const item = raw.trim();
    if (!item) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push(item);
  }
  return items;
}

/** Splits a textarea into non-empty trimmed lines. */
export function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

export function formList(formData: FormData, key: string): string[] {
  return splitList(formString(formData, key));
}
