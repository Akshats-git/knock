import { currentAccount, sessionEmail, testMailSigningReady } from "@/lib/session";
import { sendMail, smtpConfigured, reserveDailySend } from "@/lib/mailer";
import { personById, companyById } from "@/lib/data";

export const maxDuration = 30;

/**
 * Test send. The recipient is ALWAYS the signed-in user's verified address.
 * Any "to" field in the request is ignored by design.
 */
export async function POST(req: Request) {
  const account = await currentAccount();
  const me = await sessionEmail(account?.uid);
  if (!me) return Response.json({ error: "Confirm your address first." }, { status: 401 });
  if (!smtpConfigured()) return Response.json({ error: "Sending is not configured on this deployment." }, { status: 503 });
  if (!testMailSigningReady()) return Response.json({ error: "Set SESSION_SECRET before sending test mail." }, { status: 503 });

  const form = await req.formData().catch(() => null);
  if (!form) return Response.json({ error: "Choose a draft to send." }, { status: 400 });
  if ((form.has("accountId") && form.get("accountId") !== account?.uid) || (form.has("expectedEmail") && form.get("expectedEmail") !== me))
    return Response.json({ error: "Your signed-in account or test address changed. Review the draft and try again." }, { status: 409 });
  const subject = String(form.get("subject") ?? "");
  const body = String(form.get("body") ?? "");
  const person = personById.get(String(form.get("personId") ?? ""));
  if (!subject.trim() || !body.trim() || !person) return Response.json({ error: "Missing subject, body or founder." }, { status: 400 });
  if (subject.length > 200 || body.length > 5000) return Response.json({ error: "Use a subject up to 200 characters and an email body up to 5,000 characters." }, { status: 400 });

  const cv = form.get("cv");
  if (cv instanceof File && (!cv.size || cv.size > 5 * 1024 * 1024 || cv.type !== "application/pdf"))
    return Response.json({ error: "Choose a PDF up to 5 MB or remove the attachment." }, { status: 400 });
  const attachments =
    cv instanceof File
      ? [{ filename: cv.name || "CV.pdf", content: Buffer.from(await cv.arrayBuffer()), contentType: "application/pdf" }]
      : undefined;

  const company = companyById.get(person.companyId)!;
  const banner = `[Knock test send. In real use this goes to ${person.name} at ${company.name}, from your own mailbox.]\n\n`;
  const release = reserveDailySend(me);
  if (!release) return Response.json({ error: "Daily test-send limit reached (20). Try again tomorrow." }, { status: 429 });
  try {
    await sendMail({ to: me, subject, text: banner + body, attachments });
  } catch {
    release();
    return Response.json({ error: "The mail server refused the message. Try again in a minute." }, { status: 502 });
  }
  return Response.json({ ok: true, to: me, attached: Boolean(attachments) });
}
