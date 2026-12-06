import { z } from "zod";
import { createAccount, DEMO_EMAIL } from "@/lib/accounts";
import { setAccount } from "@/lib/session";

const Body = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(8, "Use at least 8 characters for your password.").max(200),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message, field: parsed.error.issues[0].path[0] }, { status: 400 });
  if (parsed.data.email.toLowerCase() === DEMO_EMAIL) return Response.json({ error: "This address belongs to the demo. Use your own email or choose Try the demo.", field: "email" }, { status: 409 });
  const acct = await createAccount(parsed.data.name, parsed.data.email, parsed.data.password);
  if (acct === "exists") return Response.json({ error: "An account with this email already exists. Sign in instead.", field: "email" }, { status: 409 });
  await setAccount({ uid: acct.id, email: acct.email, name: acct.name });
  return Response.json({ ok: true });
}
