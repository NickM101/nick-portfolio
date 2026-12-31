import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { closeDb, getDb } from "@/db";
import { users } from "@/db/schema";
import {
  MAX_LOGIN_ATTEMPTS,
  accountAttemptKey,
  clearLoginAttempts,
  clientIpFromHeaders,
  createSession,
  destroySessionToken,
  getUserByToken,
  ipAttemptKey,
  isLoginRateLimited,
  recordFailedLogin,
  safeAdminNext,
  setUserPassword,
  verifyCredentials,
} from "@/lib/auth";
import { hashPassword } from "@/lib/security";
import { resetDb } from "./helpers";

async function createUser(): Promise<string> {
  const id = crypto.randomUUID();
  await getDb()
    .insert(users)
    .values({ id, email: "owner@example.com", name: "Owner", passwordHash: await hashPassword("a-long-password") });
  return id;
}

beforeEach(async () => {
  await resetDb();
});

afterAll(() => {
  closeDb();
});

describe("credentials", () => {
  it("verifies the right password and rejects the wrong one or unknown account", async () => {
    await createUser();
    const ok = await verifyCredentials("OWNER@example.com ", "a-long-password");
    expect(ok).toMatchObject({ email: "owner@example.com", name: "Owner" });
    expect(await verifyCredentials("owner@example.com", "wrong")).toBeNull();
    expect(await verifyCredentials("nobody@example.com", "a-long-password")).toBeNull();
  });

  it("can rotate the stored password", async () => {
    const id = await createUser();
    await setUserPassword(id, await hashPassword("new-password-123"));
    expect(await verifyCredentials("owner@example.com", "a-long-password")).toBeNull();
    expect(await verifyCredentials("owner@example.com", "new-password-123")).not.toBeNull();
    const row = await getDb().select().from(users).where(eq(users.id, id));
    expect(row[0]?.passwordHash.startsWith("scrypt$")).toBe(true);
  });
});

describe("sessions", () => {
  it("creates a session for a raw token, not the stored hash, and revokes it", async () => {
    const id = await createUser();
    const session = await createSession(id);
    const { sessions } = await import("@/db/schema");
    const stored = await getDb().select().from(sessions).where(eq(sessions.userId, id));
    expect(stored).toHaveLength(1);
    expect(stored[0]?.tokenHash).not.toBe(session.token);
    expect(stored[0]?.tokenHash).toHaveLength(64);
    expect(await getUserByToken(session.token)).toMatchObject({ id, email: "owner@example.com" });
    expect(await getUserByToken("not-a-real-token")).toBeNull();

    await destroySessionToken(session.token);
    expect(await getUserByToken(session.token)).toBeNull();
  });

  it("does not return an expired session", async () => {
    const id = await createUser();
    const session = await createSession(id);
    const { sessions } = await import("@/db/schema");
    await getDb()
      .update(sessions)
      .set({ expiresAt: Date.now() - 1000 })
      .where(eq(sessions.userId, id));
    expect(await getUserByToken(session.token)).toBeNull();
  });
});

describe("login throttling", () => {
  it("blocks after the configured number of failures and clears on success", async () => {
    const key = accountAttemptKey("Owner@Example.com ");
    const other = accountAttemptKey("other@example.com");
    const ip = ipAttemptKey("127.0.0.1");
    expect(await isLoginRateLimited(key)).toBe(false);
    for (let i = 0; i < MAX_LOGIN_ATTEMPTS; i += 1) await recordFailedLogin(key);
    // The account-global key blocks the account regardless of which IP is used.
    expect(await isLoginRateLimited(key)).toBe(true);
    expect(await isLoginRateLimited(ip)).toBe(false);
    expect(await isLoginRateLimited(other)).toBe(false);

    await clearLoginAttempts(key);
    expect(await isLoginRateLimited(key)).toBe(false);
  });

  it("normalizes proxy IPs and only allows admin-relative next paths", () => {
    expect(clientIpFromHeaders("203.0.113.5, 10.0.0.1", null)).toBe("203.0.113.5");
    expect(clientIpFromHeaders(null, "198.51.100.7")).toBe("198.51.100.7");
    expect(clientIpFromHeaders(null, null)).toBe("local");

    expect(safeAdminNext("/admin/writing?tab=drafts")).toBe("/admin/writing?tab=drafts");
    expect(safeAdminNext("/admin")).toBe("/admin");
    expect(safeAdminNext("https://evil.example/admin")).toBe("/admin");
    expect(safeAdminNext("//evil.example/admin")).toBe("/admin");
    expect(safeAdminNext("/admin\\..\\evil")).toBe("/admin");
    expect(safeAdminNext("/\\evil")).toBe("/admin");
    expect(safeAdminNext("/admin/\u0000evil")).toBe("/admin");
  });
});
