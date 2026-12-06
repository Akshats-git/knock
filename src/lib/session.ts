import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "knock_session";

function secret() {
  const s = process.env.SESSION_SECRET || (process.env.NODE_ENV !== "production" ? "knock-dev-secret-change-me-in-production" : "");
  return s ? new TextEncoder().encode(s) : null;
}

export async function signToken(payload: Record<string, string>, ttl: string) {
  const key = secret();
  if (!key) throw new Error("SESSION_SECRET is not set");
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(ttl).sign(key);
}

export async function readToken<T extends Record<string, unknown>>(token: string): Promise<T | null> {
  const key = secret();
  if (!key) return null;
  try {
    return (await jwtVerify(token, key)).payload as T;
  } catch {
    return null;
  }
}

/** The verified address of the person using this browser, or null. */
export async function sessionEmail(): Promise<string | null> {
  const c = (await cookies()).get(COOKIE)?.value;
  if (!c) return null;
  const p = await readToken<{ email: string; purpose: string }>(c);
  return p?.purpose === "session" ? p.email : null;
}

export async function setSession(email: string) {
  const token = await signToken({ email, purpose: "session" }, "30d");
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}

/** False in production when SESSION_SECRET is missing: links could not be signed. */
export const sessionReady = () => secret() !== null;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
