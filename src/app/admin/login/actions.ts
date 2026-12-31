"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  accountAttemptKey,
  clearLoginAttempts,
  clientIpFromHeaders,
  createSession,
  destroySessionToken,
  getSessionCookieOptions,
  ipAttemptKey,
  isLoginRateLimited,
  recordFailedLogin,
  safeAdminNext,
  verifyCredentials,
} from "@/lib/auth";
import { formString, type ActionState } from "@/lib/forms";
import { loginSchema } from "@/lib/validation";

async function clientIp(): Promise<string> {
  const store = await headers();
  return clientIpFromHeaders(store.get("x-forwarded-for"), store.get("x-real-ip"));
}

export async function loginAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formString(formData, "email"),
    password: formString(formData, "password"),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email address and password." };
  }

  const ip = await clientIp();
  const accountKey = accountAttemptKey(parsed.data.email);
  const ipKey = ipAttemptKey(ip);
  if ((await isLoginRateLimited(accountKey)) || (await isLoginRateLimited(ipKey))) {
    return { error: "Too many sign-in attempts. Wait 15 minutes and try again." };
  }

  // Claim the attempt before the async password check so parallel guesses cannot
  // all slip past the limit. A successful sign-in clears both counters.
  await recordFailedLogin(accountKey);
  await recordFailedLogin(ipKey);

  const user = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!user) {
    return { error: "That email and password combination is not correct." };
  }

  await clearLoginAttempts(accountKey);
  await clearLoginAttempts(ipKey);
  const session = await createSession(user.id);
  const store = await cookies();
  store.set(SESSION_COOKIE, session.token, await getSessionCookieOptions(session.expiresAt));
  redirect(safeAdminNext(formString(formData, "next")));
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await destroySessionToken(token);
  store.delete(SESSION_COOKIE);
  redirect("/admin/login?loggedOut=1");
}
