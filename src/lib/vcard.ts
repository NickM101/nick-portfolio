import type { Profile } from "@/content/types";

function escapeValue(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/** Keep lines within the 75-octet limit from RFC 2426 by folding with CRLF + space. */
function foldLine(line: string): string {
  const limit = 75;
  const parts: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const char of line) {
    const charBytes = Buffer.byteLength(char, "utf8");
    if (currentBytes + charBytes > limit) {
      parts.push(current);
      current = ` ${char}`;
      currentBytes = 1 + charBytes;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }

  parts.push(current);
  return parts.join("\r\n");
}

function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? `+${digits.slice(1).replace(/\+/g, "")}` : digits.replace(/\+/g, "");
}

/** Stable `.vcf` filename derived from the public profile name. */
export function vcardFilename(profile: Pick<Profile, "firstName" | "lastName">): string {
  const base = `${profile.firstName} ${profile.lastName}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "contact"}.vcf`;
}

/**
 * Builds a vCard 3.0 contact card from the live public profile.
 * Placeholder email and phone values are intentionally left out.
 */
export function buildVCard(profile: Profile, siteUrl: string): string {
  const fullName = [profile.firstName, profile.lastName].map((part) => part.trim()).filter(Boolean).join(" ");
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeValue(profile.lastName.trim())};${escapeValue(profile.firstName.trim())};;;`,
    `FN:${escapeValue(fullName)}`,
  ];

  if (profile.role.trim()) {
    lines.push(`TITLE:${escapeValue(profile.role.trim())}`);
  }
  if (!profile.emailIsPlaceholder && profile.email.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET:${escapeValue(profile.email.trim())}`);
  }
  if (!profile.whatsappIsPlaceholder) {
    const phone = normalizePhone(profile.whatsapp);
    if (phone) {
      lines.push(`TEL;TYPE=CELL,VOICE:${phone}`);
    }
  }
  if (profile.location.trim()) {
    lines.push(`ADR;TYPE=WORK:;;;${escapeValue(profile.location.trim())};;;;`);
  }
  lines.push(`URL:${siteUrl}`);
  for (const social of profile.socials) {
    if (!social.href || !social.href.trim()) continue;
    const type = social.label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-") || "web";
    lines.push(`X-SOCIALPROFILE;TYPE=${type}:${escapeValue(social.href.trim())}`);
  }
  lines.push("END:VCARD");

  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}
