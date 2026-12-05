import { clearSession, sessionEmail } from "@/lib/session";
import { smtpConfigured } from "@/lib/mailer";
import { llmEnabled } from "@/lib/llm";

export async function GET() {
  return Response.json({ email: await sessionEmail(), smtp: smtpConfigured(), llm: llmEnabled() });
}

export async function DELETE() {
  await clearSession();
  return Response.json({ ok: true });
}
