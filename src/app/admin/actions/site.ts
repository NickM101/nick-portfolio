"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import type { DisciplineGroup, DisciplineGroupId, SceneLinks, SocialLink, StoredProfile } from "@/content/types";
import { requireUser } from "@/lib/auth";
import { getStoredProfile, SETTING_KEYS, writeSetting } from "@/lib/data/settings";
import { formString, splitList, zodFieldErrors, type ActionState } from "@/lib/forms";
import { mediaUrlSchema, SLUG_PATTERN, slugify } from "@/lib/validation";

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => value === "" || /^https?:\/\/[^\s]+$/i.test(value), "Enter a full http(s) URL.");

function errorMessage(error: unknown, fallback: string): string {
  console.error(fallback, error);
  return fallback;
}

/* -------------------------------------------------------------------------- */
/* Profile                                                                    */
/* -------------------------------------------------------------------------- */

const profileSchema = z.object({
  firstName: z.string().trim().min(1, "Add a first name.").max(80),
  lastName: z.string().trim().max(80).default(""),
  role: z.string().trim().min(1, "Add a role.").max(120),
  description: z.string().trim().min(1, "Add the site meta description.").max(300),
  slogan: z.string().trim().max(200).default(""),
  intro: z.string().trim().max(1200).default(""),
  availability: z.string().trim().max(160).default(""),
  location: z.string().trim().max(120).default(""),
  nationality: z.string().trim().max(80).default(""),
  yearsOfExperience: z.string().trim().max(40).default(""),
  timeZone: z.string().trim().max(80).default(""),
  timeZoneLabel: z.string().trim().max(20).default(""),
  coordinates: z.string().trim().max(60).default(""),
  portraitSrc: mediaUrlSchema.refine((value) => value.length > 0, "Upload or paste a portrait image."),
  portraitAlt: z.string().trim().min(1, "Add alt text for the portrait image.").max(240),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
  whatsapp: z.string().trim().max(40).default(""),
  currentlyExploring: z.string().trim().max(160).default(""),
});

const socialSchema = z.object({
  label: z.string().trim().min(1, "Add a label for this link.").max(40),
  href: httpUrl,
});

export async function saveProfileAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireUser();

  const parsed = profileSchema.safeParse({
    firstName: formString(formData, "firstName"),
    lastName: formString(formData, "lastName"),
    role: formString(formData, "role"),
    description: formString(formData, "description"),
    slogan: formString(formData, "slogan"),
    intro: formString(formData, "intro"),
    availability: formString(formData, "availability"),
    location: formString(formData, "location"),
    nationality: formString(formData, "nationality"),
    yearsOfExperience: formString(formData, "yearsOfExperience"),
    timeZone: formString(formData, "timeZone"),
    timeZoneLabel: formString(formData, "timeZoneLabel"),
    coordinates: formString(formData, "coordinates"),
    portraitSrc: formString(formData, "portraitSrc"),
    portraitAlt: formString(formData, "portraitAlt"),
    email: formString(formData, "email"),
    whatsapp: formString(formData, "whatsapp"),
    currentlyExploring: formString(formData, "currentlyExploring"),
  });

  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }

  const fieldErrors: Record<string, string> = {};
  const labels = formData.getAll("socialLabel").map((value) => (typeof value === "string" ? value : ""));
  const hrefs = formData.getAll("socialHref").map((value) => (typeof value === "string" ? value : ""));
  const rowCount = Math.max(labels.length, hrefs.length);
  const socials: SocialLink[] = [];
  const seenLabels = new Set<string>();

  for (let index = 0; index < rowCount; index += 1) {
    const rawLabel = labels[index] ?? "";
    const rawHref = hrefs[index] ?? "";
    if (!rawLabel.trim() && !rawHref.trim()) continue;

    const social = socialSchema.safeParse({ label: rawLabel, href: rawHref });
    if (!social.success) {
      for (const issue of social.error.issues) {
        const field = issue.path[0] === "href" ? "href" : "label";
        const key = `socials.${index}.${field}`;
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      continue;
    }
    const dedupeKey = social.data.label.toLowerCase();
    if (seenLabels.has(dedupeKey)) {
      fieldErrors[`socials.${index}.label`] = "Each link needs a unique label.";
      continue;
    }
    seenLabels.add(dedupeKey);
    socials.push({ label: social.data.label, href: social.data.href || null });
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Please fix the highlighted fields.", fieldErrors };
  }

  try {
    const existing = await getStoredProfile();
    const data = parsed.data;
    const next: StoredProfile = {
      ...existing,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      description: data.description,
      slogan: data.slogan,
      intro: data.intro,
      availability: data.availability,
      location: data.location,
      nationality: data.nationality,
      yearsOfExperience: data.yearsOfExperience,
      timeZone: data.timeZone,
      timeZoneLabel: data.timeZoneLabel,
      coordinates: data.coordinates,
      portrait: { src: data.portraitSrc, alt: data.portraitAlt },
      email: data.email,
      // Derived flag: the site shows the "placeholder email" hint until the default is replaced.
      emailIsPlaceholder: data.email === "hello@example.com",
      whatsapp: data.whatsapp,
      whatsappIsPlaceholder: data.whatsapp.replace(/\D/g, "") === "254700000000",
      socials,
      currentlyExploring: data.currentlyExploring,
    };
    await writeSetting(SETTING_KEYS.profile, next);
  } catch (error) {
    return { error: errorMessage(error, "The profile could not be saved. Try again.") };
  }

  updateTag("content");
  return { success: "Profile updated. Public pages now use the new details." };
}

/* -------------------------------------------------------------------------- */
/* About                                                                      */
/* -------------------------------------------------------------------------- */

const aboutSchema = z.object({
  lede: z.string().trim().min(1, "Add a short lede.").max(600),
  paragraphs: z
    .array(z.string().trim().min(1).max(2000))
    .min(1, "Add at least one paragraph.")
    .max(12, "Use 12 paragraphs or fewer."),
  timeline: z
    .array(
      z.object({
        period: z.string().trim().max(80),
        title: z.string().trim().min(1, "Add a title for each timeline step.").max(120),
        body: z.string().trim().max(600),
      }),
    )
    .max(20, "Use 20 timeline steps or fewer."),
  offClock: z.array(z.string().trim().min(1).max(100)).max(12, "Use 12 off-the-clock notes or fewer."),
  toolbox: z.array(z.string().trim().min(1).max(40)).max(60, "Use 60 tools or fewer."),
});

function splitLines(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function saveAboutAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();

  const paragraphs = formString(formData, "paragraphs")
    .split(/\r?\n[ \t]*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const timeline = splitLines(formString(formData, "timeline")).map((line) => {
    const [period = "", title = "", ...body] = line.split("|").map((part) => part.trim());
    return { period, title, body: body.join(" | ") };
  });

  const offClock = splitLines(formString(formData, "offClock"));

  const parsed = aboutSchema.safeParse({
    lede: formString(formData, "lede"),
    paragraphs,
    timeline,
    offClock,
    toolbox: splitList(formString(formData, "toolbox")),
  });

  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    await writeSetting(SETTING_KEYS.about, parsed.data);
  } catch (error) {
    return { error: errorMessage(error, "The about section could not be saved. Try again.") };
  }

  updateTag("content");
  return { success: "About section updated." };
}

/* -------------------------------------------------------------------------- */
/* Expertise groups                                                           */
/* -------------------------------------------------------------------------- */

const GROUP_IDS: readonly DisciplineGroupId[] = ["digital", "systems"];
const ICONS = ["code", "brain", "cpu", "workflow"] as const;

const disciplineSchema = z.object({
  id: z.string().trim().max(80).optional().default(""),
  title: z.string().trim().min(2, "Add a discipline title.").max(80),
  summary: z.string().trim().max(600).default(""),
  icon: z.enum(ICONS),
  focus: z.array(z.string().trim().min(1).max(40)).max(12, "Use 12 focus areas or fewer.").default([]),
});

const groupSchema = z.object({
  heroTitle: z.string().trim().min(1, "Add the short hero word.").max(40),
  title: z.string().trim().min(1, "Add a group title.").max(80),
  summary: z.string().trim().max(400).default(""),
  portraitSrc: mediaUrlSchema,
  portraitAlt: z.string().trim().max(240).default(""),
  disciplines: z
    .array(disciplineSchema)
    .min(1, "Keep at least one discipline in this group.")
    .max(4, "Use four disciplines or fewer per group."),
});

const groupsSchema = z.object({
  groups: z.tuple([groupSchema, groupSchema]),
});

function uniqueDisciplineId(rawId: string, title: string, used: Set<string>, index: number): string {
  const preferred = SLUG_PATTERN.test(rawId) ? rawId : slugify(title) || `discipline-${index + 1}`;
  let candidate = preferred;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${preferred}-${suffix}`;
    suffix += 1;
  }
  used.add(candidate);
  return candidate;
}

/**
 * Saves both expertise groups. The client sends one hidden JSON field shaped
 * `{ groups: [{ heroTitle, title, summary, portraitSrc, portraitAlt, disciplines: [{ id, title, summary, icon, focus }] }] }`.
 * Group ids are fixed ("digital", "systems"); discipline ids are preserved or slugified uniquely.
 */
export async function saveGroupsAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();

  let raw: unknown;
  try {
    raw = JSON.parse(formString(formData, "groups") || "null");
  } catch {
    return { error: "The expertise data could not be read. Reload the page and try again." };
  }

  const parsed = groupsSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }

  const nextGroups: DisciplineGroup[] = parsed.data.groups.map((group, groupIndex) => {
    const usedIds = new Set<string>();
    return {
      id: GROUP_IDS[groupIndex]!,
      heroTitle: group.heroTitle,
      title: group.title,
      summary: group.summary,
      ...(group.portraitSrc ? { portrait: { src: group.portraitSrc, alt: group.portraitAlt } } : {}),
      disciplines: group.disciplines.map((discipline, disciplineIndex) => ({
        id: uniqueDisciplineId(discipline.id, discipline.title, usedIds, disciplineIndex),
        title: discipline.title,
        summary: discipline.summary,
        icon: discipline.icon,
        focus: discipline.focus,
      })),
    };
  });

  try {
    await writeSetting(SETTING_KEYS.groups, nextGroups);
  } catch (error) {
    return { error: errorMessage(error, "The expertise groups could not be saved. Try again.") };
  }

  updateTag("content");
  return { success: "Expertise groups updated." };
}

/* -------------------------------------------------------------------------- */
/* Contact copy                                                               */
/* -------------------------------------------------------------------------- */

const contactSchema = z.object({
  contact: z.string().trim().min(1, "Add a short contact message.").max(600, "Keep it under 600 characters."),
});

export async function saveContactAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();

  const parsed = contactSchema.safeParse({ contact: formString(formData, "contact") });
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }

  try {
    await writeSetting(SETTING_KEYS.contact, parsed.data.contact);
  } catch (error) {
    return { error: errorMessage(error, "The contact copy could not be saved. Try again.") };
  }

  updateTag("content");
  return { success: "Contact copy updated." };
}

/* -------------------------------------------------------------------------- */
/* Footer scene links                                                         */
/* -------------------------------------------------------------------------- */

const sceneSchema = z.object({
  prints: httpUrl,
});

export async function saveSceneAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser();

  const parsed = sceneSchema.safeParse({
    prints: formString(formData, "prints"),
  });
  if (!parsed.success) {
    return { error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }

  const scene: SceneLinks = {
    prints: parsed.data.prints || null,
  };

  try {
    await writeSetting(SETTING_KEYS.scene, scene);
  } catch (error) {
    return { error: errorMessage(error, "The scene links could not be saved. Try again.") };
  }

  updateTag("content");
  return { success: "Footer scene links updated." };
}
