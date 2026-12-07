/** Destinations that can be resumed after signing in, including an inbox confirmation. */
export function authReturnPath(value: string | null, fallback = "/app/background"): string {
  if (!value?.startsWith("/")) return fallback;
  const base = "https://knock.invalid";
  try {
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    if (/^\/app(?:\/|$)/.test(url.pathname)) return url.pathname + url.search + url.hash;
    if (url.pathname === "/api/verify/confirm" && url.searchParams.get("token")) return url.pathname + url.search;
  } catch { /* Use the normal account landing page. */ }
  return fallback;
}
