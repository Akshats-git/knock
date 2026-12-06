import { clearSession, currentAccount, sessionEmail } from "@/lib/session";
import { smtpConfigured } from "@/lib/mailer";
import { llmStatus } from "@/lib/llm";

export async function GET() {
  const account = await currentAccount();
  return Response.json({ accountId: account?.uid ?? null, email: await sessionEmail(account?.uid), smtp: smtpConfigured(), llm: await llmStatus() });
}

export async function DELETE() {
  await clearSession();
  return Response.json({ ok: true });
}
