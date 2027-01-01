import { describe, expect, it } from "vitest";
import { localContent } from "@/content/local";
import { createQrMatrix, qrCenterMarkSpan } from "@/lib/qr";
import { buildVCard, vcardFilename } from "@/lib/vcard";

const baseProfile = {
  ...localContent.profile,
  email: "hello@example.com",
  emailIsPlaceholder: true,
  whatsapp: "+254 700 000 000",
  whatsappIsPlaceholder: true,
  socials: [
    { label: "GitHub", href: "https://github.com/nick" },
    { label: "LinkedIn", href: null },
  ],
};

describe("vCard", () => {
  it("omits placeholder contact details and includes live profile fields", () => {
    const card = buildVCard(baseProfile, "https://nick.example");
    expect(card).toContain("BEGIN:VCARD\r\nVERSION:3.0\r\n");
    expect(card).toContain("N:Munene;Nick;;;\r\n");
    expect(card).toContain("FN:Nick Munene\r\n");
    expect(card).toContain("TITLE:Applied AI & Connected Systems Engineer\r\n");
    expect(card).toContain("URL:https://nick.example\r\n");
    expect(card).toContain("ADR;TYPE=WORK:;;;Kenya · Remote;;;;\r\n");
    expect(card).toContain("X-SOCIALPROFILE;TYPE=github:https://github.com/nick\r\n");
    expect(card).not.toContain("EMAIL;");
    expect(card).not.toContain("TEL;");
    expect(card).not.toContain("LinkedIn");
    expect(card.endsWith("END:VCARD\r\n")).toBe(true);
  });

  it("includes real email and phone and escapes values", () => {
    const card = buildVCard(
      {
        ...baseProfile,
        firstName: "Ada",
        lastName: "Lovelace; Jr",
        role: "Engineer, writer",
        email: "ada@example.org",
        emailIsPlaceholder: false,
        whatsapp: "+254 (700) 123-456",
        whatsappIsPlaceholder: false,
      },
      "https://ada.example",
    );
    expect(card).toContain("N:Lovelace\\; Jr;Ada;;;\r\n");
    expect(card).toContain("FN:Ada Lovelace\\; Jr\r\n");
    expect(card).toContain("TITLE:Engineer\\, writer\r\n");
    expect(card).toContain("EMAIL;TYPE=INTERNET:ada@example.org\r\n");
    expect(card).toContain("TEL;TYPE=CELL,VOICE:+254700123456\r\n");
  });

  it("derives a safe filename from the name", () => {
    expect(vcardFilename({ firstName: "Nick", lastName: "Munene" })).toBe("nick-munene.vcf");
    expect(vcardFilename({ firstName: "Jörg", lastName: "Müller" })).toBe("jorg-muller.vcf");
    expect(vcardFilename({ firstName: "  ", lastName: "" })).toBe("contact.vcf");
  });
});

describe("contact QR", () => {
  it("builds a high-error-correction matrix with room for a center mark", () => {
    const matrix = createQrMatrix("https://nick.example/connect");
    expect(matrix.size).toBeGreaterThanOrEqual(21);
    expect(matrix.modules).toHaveLength(matrix.size);
    expect(matrix.modules[0]).toHaveLength(matrix.size);
    expect(matrix.modules.flat().some(Boolean)).toBe(true);
    expect(qrCenterMarkSpan(matrix.size)).toBeLessThan(7);
  });
});
