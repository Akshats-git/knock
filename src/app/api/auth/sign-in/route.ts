import { checkPassword } from "@/lib/accounts";
import { setAccount } from "@/lib/session";
import { z } from "zod";

export async function POST(req: Request) {
  const parsed = z.object({ email: z.string().trim().min(1), password: z.string().min(1).max(200) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Enter your email and password." }, { status: 400 });
  const { email, password } = parsed.data;
  const acct = await checkPassword(email, password);
  if (!acct) return Response.json({ error: "That email and password do not match an account." }, { status: 401 });
  await setAccount({ uid: acct.id, email: acct.email, name: acct.name });
  return Response.json({ ok: true });
}
