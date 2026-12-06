import { EMAIL_RE, sessionReady, signToken } from "@/lib/session";
import { sendMail, smtpConfigured, underDailyCap } from "@/lib/mailer";

/** Send a one-time link that proves the user owns this address. */
export async function POST(req: Request) {
  const { email, next } = (await req.json()) as { email?: string; next?: string };
  const addr = (email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(addr)) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!smtpConfigured()) return Response.json({ mode: "preview" });
  if (!sessionReady()) return Response.json({ error: "SESSION_SECRET is not set on this server, so the confirmation link cannot be signed." }, { status: 503 });
  if (!underDailyCap(`verify:${addr}`, 5)) return Response.json({ error: "Too many links sent to this address today." }, { status: 429 });

  const safeNext = typeof next === "string" && next.startsWith("/app/") ? next : "/app/founders";
  const token = await signToken({ email: addr, purpose: "verify", next: safeNext }, "20m");
  const base = process.env.APP_URL || new URL(req.url).origin;
  const link = `${base}/api/verify/confirm?token=${encodeURIComponent(token)}`;
  try {
    await sendMail({
      to: addr,
      subject: "Confirm your address for Knock test sends",
      text: `Open this link to let Knock send test emails to ${addr}:\n\n${link}\n\nThe link works for 20 minutes. Knock only ever sends test emails to the address you confirm here. If you did not ask for this, ignore this email.`,
    });
  } catch {
    return Response.json({ error: "The mail server refused the message. Check the SMTP settings." }, { status: 502 });
  }
  return Response.json({ mode: "sent" });
}
