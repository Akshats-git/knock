import "server-only";
import { ACCOUNT_COOKIE, readAccountToken, readToken, signToken, tokenReady } from "./token";

export { readToken, signToken };
import { cookies } from "next/headers";

const COOKIE = "knock_session";

/** The verified address of the person using this browser, or null. */
export async function sessionEmail(accountId?: string): Promise<string | null> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return null;
  const p = await readToken<{ email: string; purpose: string; uid?: string }>(c);
  return accountId && p?.purpose === "session" && p.uid === accountId ? p.email : null;
}

export async function setSession(email: string, uid: string) {
  const token = await signToken({ email, uid, purpose: "session" }, "30d");
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

/** False in production when SESSION_SECRET is missing: links could not be signed. */
export const sessionReady = tokenReady;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** The signed-in account (sign-in, not the test-send address), or null. */
export async function currentAccount(expectedId?: string | null) {
  const account = await readAccountToken((await cookies()).get(ACCOUNT_COOKIE)?.value);
  return expectedId != null && account?.uid !== expectedId ? null : account;
}

export async function setAccount(a: { uid: string; email: string; name: string }) {
  const token = await signToken({ ...a, purpose: "account" }, "30d");
  (await cookies()).set(ACCOUNT_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function clearAccount() {
  const jar = await cookies();
  jar.delete(ACCOUNT_COOKIE);
  jar.delete(COOKIE);
}
