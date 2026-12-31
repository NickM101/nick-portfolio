import { describe, expect, it } from "vitest";
import { hashPassword, randomToken, sha256, verifyPassword } from "@/lib/security";

describe("password hashing", () => {
  it("verifies a correct password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct horse battery staple");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("correct horse battery staple", hash)).toBe(true);
    expect(await verifyPassword("wrong password", hash)).toBe(false);
  });

  it("uses a unique salt each time", async () => {
    const first = await hashPassword("same password");
    const second = await hashPassword("same password");
    expect(first).not.toBe(second);
    expect(await verifyPassword("same password", first)).toBe(true);
    expect(await verifyPassword("same password", second)).toBe(true);
  });

  it("rejects malformed stored hashes instead of throwing", async () => {
    expect(await verifyPassword("anything", "")).toBe(false);
    expect(await verifyPassword("anything", "scrypt$broken")).toBe(false);
    expect(await verifyPassword("anything", "bcrypt$1$2$3$4$5")).toBe(false);
  });
});

describe("token helpers", () => {
  it("creates random tokens and stable hashes", () => {
    const a = randomToken();
    const b = randomToken();
    expect(a).not.toBe(b);
    expect(sha256(a)).toBe(sha256(a));
    expect(sha256(a)).not.toBe(a);
  });
});
