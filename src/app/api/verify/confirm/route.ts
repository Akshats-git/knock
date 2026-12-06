import { currentAccount, readToken, setSession } from "@/lib/session";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const p = await readToken<{ email: string; purpose: string; next: string; uid?: string }>(url.searchParams.get("token") ?? "");
  if (!p?.uid || p.purpose !== "verify") return Response.redirect(new URL("/app/founders?verify=expired", url.origin), 303);
  const account = await currentAccount();
  if (account && account.uid !== p.uid) return Response.redirect(new URL("/app/founders?verify=account", url.origin), 303);
  await setSession(p.email, p.uid);
  const next = new URL(p.next, url.origin);
  next.searchParams.set("verified", "1");
  return Response.redirect(next, 303);
}
