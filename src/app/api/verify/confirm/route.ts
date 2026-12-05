import { readToken, setSession } from "@/lib/session";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const p = await readToken<{ email: string; purpose: string; next: string }>(url.searchParams.get("token") ?? "");
  if (!p || p.purpose !== "verify") return Response.redirect(new URL("/app/founders?verify=expired", url.origin), 303);
  await setSession(p.email);
  return Response.redirect(new URL(`${p.next}?verified=1`, url.origin), 303);
}
