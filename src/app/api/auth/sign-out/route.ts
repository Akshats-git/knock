import { clearAccount } from "@/lib/session";

export async function POST() {
  await clearAccount();
  return Response.json({ ok: true });
}
