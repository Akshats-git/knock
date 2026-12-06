import { demoAccount } from "@/lib/accounts";
import { setAccount } from "@/lib/session";

/** Signs in to the shared demo account and opens the app with a sample student loaded. */
export async function POST() {
  const acct = await demoAccount();
  await setAccount({ uid: acct.id, email: acct.email, name: acct.name });
  return Response.json({ ok: true, next: "/app/background?sample=riya" });
}
