import { describe, expect, it } from "vitest";
import { contactFormSchema, projectInputSchema, resumeEntrySchema, slugify, slugSchema } from "@/lib/validation";
import { splitLines, splitList } from "@/lib/forms";

describe("contact form validation", () => {
  const valid = {
    name: "Ada Lovelace",
    email: "ADA@Example.com ",
    phone: "+254 700 123 456",
    subject: "Hello",
    message: "I would love to talk about a new engineering project soon.",
    website: "",
  };

  it("accepts a valid message and normalizes the email", () => {
    const parsed = contactFormSchema.parse(valid);
    expect(parsed.email).toBe("ada@example.com");
    expect(parsed.phone).toBe("+254 700 123 456");
  });

  it("rejects short messages, bad emails, bad phones and a filled honeypot", () => {
    expect(contactFormSchema.safeParse({ ...valid, message: "too short" }).success).toBe(false);
    expect(contactFormSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    expect(contactFormSchema.safeParse({ ...valid, phone: "call me" }).success).toBe(false);
    expect(contactFormSchema.safeParse({ ...valid, website: "spam" }).success).toBe(false);
  });
});

describe("slug helpers", () => {
  it("slugifies titles and validates the allowed character set", () => {
    expect(slugify("  Hello, World! — 2026  ")).toBe("hello-world-2026");
    expect(slugSchema.safeParse("hello-world").success).toBe(true);
    expect(slugSchema.safeParse("Hello World").success).toBe(false);
    expect(slugSchema.safeParse("double--dash").success).toBe(false);
    expect(slugSchema.safeParse("../admin").success).toBe(false);
  });
});

describe("content input validation", () => {
  it("rejects unsafe media URLs and non-http project links", () => {
    const base = {
      title: "Valid project",
      slug: "valid-project",
      category: "Engineering",
      group: "digital",
      summary: "A summary that is comfortably long enough.",
      body: "A case study body that is comfortably long enough to pass validation.",
      tags: [],
      art: "dashboard",
      coverUrl: "javascript:alert(1)",
      coverAlt: "",
      status: "draft",
      featured: false,
      sortOrder: 0,
      role: "",
      timeline: "",
      team: "",
      liveUrl: "",
      repoUrl: "",
      facts: [],
      outline: [],
      systemPath: [],
      engineeringNotes: [],
      isPlaceholder: false,
      publishedAt: null,
      seoTitle: null,
      seoDescription: null,
    };
    expect(projectInputSchema.safeParse(base).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...base, coverUrl: "/media/a.png" }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...base, coverUrl: "/media/a.png", coverAlt: "A cover image" }).success).toBe(true);
    expect(projectInputSchema.safeParse({ ...base, coverUrl: "", liveUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(projectInputSchema.safeParse({ ...base, coverUrl: "", liveUrl: "https://example.com" }).success).toBe(true);
  });

  it("validates resume entries", () => {
    expect(
      resumeEntrySchema.safeParse({
        kind: "experience",
        title: "Engineer",
        organization: "Acme",
        location: "Remote",
        startDate: "2024",
        endDate: "",
        current: true,
        description: "",
        bullets: ["Built things"],
        sortOrder: 1,
      }).success,
    ).toBe(true);
    expect(resumeEntrySchema.safeParse({ kind: "unknown", title: "x" }).success).toBe(false);
  });
});

describe("form parsing helpers", () => {
  it("splits, trims and de-duplicates comma lists and bullet lines", () => {
    expect(splitList(" TypeScript, APIs, typescript , , Next.js ")).toEqual(["TypeScript", "APIs", "Next.js"]);
    expect(splitLines("- First item\n\n* Second item\nThird item")).toEqual(["First item", "Second item", "Third item"]);
  });
});
