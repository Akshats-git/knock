import { checkPassword } from "@/lib/accounts";
import { setAccount } from "@/lib/session";

export async function POST(req: Request) {
  const { email, password } = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  if (!email || !password) return Response.json({ error: "Enter your email and password." }, { status: 400 });
  const acct = await checkPassword(email, password);
  if (!acct) return Response.json({ error: "That email and password do not match an account." }, { status: 401 });
  await setAccount({ uid: acct.id, email: acct.email, name: acct.name });
  return Response.json({ ok: true });
}
