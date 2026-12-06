import { sessionEmail } from "@/lib/session";
import { sendMail, smtpConfigured, underDailyCap } from "@/lib/mailer";
import { personById, companyById } from "@/lib/data";

export const maxDuration = 30;

/**
 * Test send. The recipient is ALWAYS the signed-in user's verified address.
 * Any "to" field in the request is ignored by design.
 */
export async function POST(req: Request) {
  const me = await sessionEmail();
  if (!me) return Response.json({ error: "Confirm your address first." }, { status: 401 });
  if (!smtpConfigured()) return Response.json({ error: "Sending is not configured on this deployment." }, { status: 503 });

  const form = await req.formData();
  const subject = String(form.get("subject") ?? "").slice(0, 200);
  const body = String(form.get("body") ?? "").slice(0, 5000);
  const person = personById.get(String(form.get("personId") ?? ""));
  if (!subject || !body || !person) return Response.json({ error: "Missing subject, body or founder." }, { status: 400 });
  if (!underDailyCap(me)) return Response.json({ error: "Daily test-send limit reached (20). Try again tomorrow." }, { status: 429 });

  const cv = form.get("cv");
  if (cv instanceof File && (!cv.size || cv.size > 5 * 1024 * 1024 || cv.type !== "application/pdf"))
    return Response.json({ error: "Choose a PDF up to 5 MB or remove the attachment." }, { status: 400 });
  const attachments =
    cv instanceof File
      ? [{ filename: cv.name || "CV.pdf", content: Buffer.from(await cv.arrayBuffer()), contentType: "application/pdf" }]
      : undefined;

  const company = companyById.get(person.companyId)!;
  const banner = `[Knock test send. In real use this goes to ${person.name} at ${company.name}, from your own mailbox.]\n\n`;
  try {
    await sendMail({ to: me, subject, text: banner + body, attachments });
  } catch {
    return Response.json({ error: "The mail server refused the message. Try again in a minute." }, { status: 502 });
  }
  return Response.json({ ok: true, to: me, attached: Boolean(attachments) });
}
