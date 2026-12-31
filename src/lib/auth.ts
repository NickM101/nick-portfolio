
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, eq, gt, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { authAttempts, sessions, users } from "@/db/schema";
import { randomToken, sha256, verifyPassword } from "./security";

export const SESSION_COOKIE = "nm_session";
export const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export interface SessionUser {
  id: string;
  email: string;
  name: string;
}

export function isSecureCookie(): boolean {
  return process.env.NODE_ENV === "production" && process.env.COOKIE_INSECURE !== "1";
}

function publicUser(row: { id: string; email: string; name: string }): SessionUser {
  return { id: row.id, email: row.email, name: row.name };
}

/** Reads the session cookie and resolves the signed-in admin, or null. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  // Session checks compare against the current time and read the DB, so they
  // always belong to a real request, never a prerender.
  await io();
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return getUserByToken(token);
}

/** Token-based lookup used by tests and route handlers that already hold the cookie value. */
export async function getUserByToken(token: string): Promise<SessionUser | null> {
  const db = getDb();
  const tokenHash = sha256(token);
  const now = Date.now();
  const rows = await db
    .select({ id: users.id, email: users.email, name: users.name, expiresAt: sessions.expiresAt })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.tokenHash, tokenHash))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt <= now) {
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
    return null;
  }
  return publicUser(row);
}

/** Guard for admin pages and server actions. Redirects unauthenticated visitors to the login page. */
export async function requireUser(returnTo?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    if (returnTo) redirect(`/admin/login?next=${encodeURIComponent(returnTo)}`);
    redirect("/admin/login");
  }
  return user;
}

/** Creates a session row and returns the raw token to place in the cookie. */
export async function createSession(userId: string): Promise<{ token: string; expiresAt: number }> {
  const db = getDb();
  const token = randomToken();
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  await db.insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt });
  // Opportunistically clean up expired sessions.
  await db.delete(sessions).where(lt(sessions.expiresAt, Date.now()));
  return { token, expiresAt };
}

export async function getSessionCookieOptions(expiresAt: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureCookie(),
    path: "/",
    expires: new Date(expiresAt),
  };
}

export async function destroySessionToken(token: string): Promise<void> {
  await getDb().delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
}

export async function destroyAllSessionsForUser(userId: string): Promise<void> {
  await getDb().delete(sessions).where(eq(sessions.userId, userId));
}

export async function verifyCredentials(email: string, password: string): Promise<SessionUser | null> {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const rows = await db.select().from(users).where(eq(users.email, normalized)).limit(1);
  const user = rows[0];
  if (!user) {
    // Spend comparable time so missing accounts are not obviously faster.
    await verifyPassword(password, "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");
    return null;
  }
  const valid = await verifyPassword(password, user.passwordHash);
  return valid ? publicUser(user) : null;
}

function attemptKey(scope: string): string {
  return scope.trim().toLowerCase().slice(0, 200);
}

export async function isLoginRateLimited(key: string): Promise<boolean> {
  const db = getDb();
  const since = Date.now() - LOGIN_WINDOW_MS;
  const rows = await db
    .select({ total: count() })
    .from(authAttempts)
    .where(and(eq(authAttempts.key, attemptKey(key)), gt(authAttempts.createdAt, since)));
  return (rows[0]?.total ?? 0) >= MAX_LOGIN_ATTEMPTS;
}

export async function recordFailedLogin(key: string): Promise<void> {
  const db = getDb();
  await db.insert(authAttempts).values({ key: attemptKey(key) });
  await db.delete(authAttempts).where(lt(authAttempts.createdAt, Date.now() - LOGIN_WINDOW_MS));
}

export async function clearLoginAttempts(key: string): Promise<void> {
  await getDb().delete(authAttempts).where(eq(authAttempts.key, attemptKey(key)));
}

/** Throttle keys: an account-global limit defeats spoofed IPs, and an IP limit defeats spraying many emails. */
export function accountAttemptKey(email: string): string {
  return `account:${email.trim().toLowerCase().slice(0, 160)}`;
}

export function ipAttemptKey(ip: string): string {
  return `ip:${ip.trim().slice(0, 100)}`;
}

/** Client IP from proxy headers, bounded to one value. */
export function clientIpFromHeaders(forwardedFor: string | null, realIp: string | null): string {
  const forwarded = forwardedFor?.split(",")[0]?.trim();
  return forwarded || realIp?.trim() || "local";
}

/** Only allow post-login redirects back into the admin area. */
export function safeAdminNext(value: string): string {
  if (value === "/admin" || (value.startsWith("/admin/") && !value.startsWith("//") && !value.includes("\\"))) {
    if (!/[\u0000-\u001f]/.test(value)) return value;
  }
  return "/admin";
}

export async function countUsers(): Promise<number> {
  const rows = await getDb().select({ total: count() }).from(users);
  return rows[0]?.total ?? 0;
}

/** Utility for scripts and tests: updates the single admin's password. */
export async function setUserPassword(userId: string, passwordHash: string): Promise<void> {
  await getDb()
    .update(users)
    .set({ passwordHash, updatedAt: Date.now() })
    .where(eq(users.id, userId));
  void sql;
}
