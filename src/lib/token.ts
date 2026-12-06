import { SignJWT, jwtVerify } from "jose";

/** Shared by route handlers and the proxy: signs and reads short JWTs. Has no cookie access of its own. */
function secret() {
  const s = process.env.SESSION_SECRET || (process.env.NODE_ENV !== "production" ? "knock-dev-secret-change-me-in-production" : "");
  return s ? new TextEncoder().encode(s) : null;
}

export const tokenReady = () => secret() !== null;

export async function signToken(payload: Record<string, string>, ttl: string) {
  const key = secret();
  if (!key) throw new Error("SESSION_SECRET is not set");
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(ttl).sign(key);
}

export async function readToken<T extends Record<string, unknown>>(token: string): Promise<T | null> {
  const key = secret();
  if (!key || !token) return null;
  try {
    return (await jwtVerify(token, key)).payload as T;
  } catch {
    return null;
  }
}

export const ACCOUNT_COOKIE = "knock_account";
export interface AccountClaims { uid: string; email: string; name: string; purpose: "account" }

export async function readAccountToken(token: string | undefined) {
  const p = await readToken<AccountClaims & Record<string, unknown>>(token ?? "");
  return p?.purpose === "account" ? p : null;
}
