"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { createMessage } from "@/lib/data/messages";
import { formString, zodFieldErrors, type ActionState } from "@/lib/forms";
import { contactFormSchema, type ContactInput } from "@/lib/validation";

const SUCCESS_MESSAGE = "Thanks — your message is in. I’ll get back to you soon.";

/** Bots submit near-instantly; humans take at least a moment to write a message. */
const MIN_FILL_MS = 1500;
/** A form left open for more than a day is treated as stale and silently discarded. */
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Sliding-window throttle keys are the client IP. The left-most X-Forwarded-For
 * value is only trustworthy behind a proxy that overwrites it; treat this as
 * best-effort spam friction rather than a hard security boundary.
 */

const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

/**
 * In-memory sliding-window rate limiter, keyed by client IP.
 *
 * Limitation: on serverless or multi-instance hosting each instance keeps its
 * own map, so the effective limit is per instance. A shared store (Redis,
 * database table) would be needed for a strict global limit across instances.
 */
const submissions = new Map<string, number[]>();

function recentSubmissions(key: string, now: number): number[] {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const list = (submissions.get(key) ?? []).filter((time) => time > cutoff);
  if (list.length > 0) submissions.set(key, list);
  else submissions.delete(key);
  return list;
}

function isRateLimited(key: string, now: number): boolean {
  if (submissions.size > 500) {
    const cutoff = now - RATE_LIMIT_WINDOW_MS;
    for (const [entryKey, times] of submissions) {
      if (!times.some((time) => time > cutoff)) submissions.delete(entryKey);
    }
  }
  return recentSubmissions(key, now).length >= RATE_LIMIT_MAX;
}

function recordSubmission(key: string, now: number): void {
  const list = recentSubmissions(key, now);
  list.push(now);
  submissions.set(key, list);
}

async function clientKey(): Promise<string> {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || store.get("x-real-ip")?.trim() || "local";
  return ip.slice(0, 100);
}

/** Optional Resend notification. Never throws: a failed email must not fail the submission. */
async function notifyByEmail(input: ContactInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFICATION_TO;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) return;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: input.email,
        subject: `Portfolio contact — ${input.subject || input.name}`,
        text: [
          `Name: ${input.name}`,
          `Email: ${input.email}`,
          `Phone: ${input.phone || "(not provided)"}`,
          `Subject: ${input.subject || "(none)"}`,
          "",
          input.message,
        ].join("\n"),
      }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("Contact notification email was rejected", response.status, detail.slice(0, 300));
    }
  } catch (error) {
    console.error("Contact notification email failed", error);
  }
}

/**
 * Public contact form submission. No auth: this is the one write action open to visitors.
 * Spam handling: a filled honeypot or a suspiciously fast/stale form gets a silent success
 * without storing anything; real submissions are validated, rate limited per IP and stored.
 */
export async function submitContactAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  // (a) Honeypot: real visitors never fill the hidden "website" field. Pretend it worked.
  if (formString(formData, "website").trim() !== "") {
    return { success: SUCCESS_MESSAGE };
  }

  // (b) Time trap: the form reports how long the visitor spent (their own clock,
  // so a skewed clock never drops a real message). Missing/zero disables the trap.
  const now = Date.now();
  const elapsedRaw = formString(formData, "elapsedMs").trim();
  const elapsed = /^\d+$/.test(elapsedRaw) ? Number(elapsedRaw) : 0;
  if (elapsed > 0 && (elapsed < MIN_FILL_MS || elapsed > MAX_FORM_AGE_MS)) {
    return { success: SUCCESS_MESSAGE };
  }

  const parsed = contactFormSchema.safeParse({
    name: formString(formData, "name"),
    email: formString(formData, "email"),
    phone: formString(formData, "phone"),
    subject: formString(formData, "subject"),
    message: formString(formData, "message"),
    website: "",
  });
  if (!parsed.success) {
    return {
      error: "Please check the highlighted fields and try again.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  // (c) Simple per-IP throttle: 3 stored messages per 10 minutes.
  const key = await clientKey();
  if (isRateLimited(key, now)) {
    return {
      error:
        "You’ve sent a few messages in the last few minutes. Please wait a little before sending another, or email me directly.",
    };
  }

  // Claim the slot before awaiting the write so parallel requests cannot all slip
  // past the check. A failed write leaves a harmless extra attempt counted.
  recordSubmission(key, now);
  try {
    await createMessage(parsed.data);
  } catch (error) {
    console.error("Contact message could not be stored", error);
    return {
      error: "Your message could not be sent right now. Please try again in a moment or email me directly.",
    };
  }
  // The public stats page counts stored messages, so refresh cached content.
  updateTag("content");

  await notifyByEmail(parsed.data);

  return { success: SUCCESS_MESSAGE };
}
