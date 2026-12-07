import { z } from "zod";
import { authReturnPath } from "@/lib/auth-return";
import { currentAccount, signToken, testMailSigningReady } from "@/lib/session";
import { sendMail, smtpConfigured, reserveDailySend } from "@/lib/mailer";

/** Send an expiring link that proves the user owns this address. */
export async function POST(req: Request) {
  const account = await currentAccount(req.headers.get("X-Knock-Account"));
  if (!account) return Response.json({ error: "Sign in again to confirm your test address." }, { status: 401 });
  const body = await req.json().catch(() => null);
  const addr = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const next = body?.next;
  if (!z.email().safeParse(addr).success) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!smtpConfigured()) return Response.json({ mode: "preview" });
  if (!testMailSigningReady()) return Response.json({ error: "Set SESSION_SECRET before sending test mail." }, { status: 503 });

  const nextPath = authReturnPath(typeof next === "string" ? next : null, "/app/founders");
  const safeNext = nextPath.startsWith("/app/") ? nextPath : "/app/founders";
  const token = await signToken({ email: addr, uid: account.uid, purpose: "verify", next: safeNext }, "20m");
  const base = process.env.APP_URL || new URL(req.url).origin;
  const link = `${base}/api/verify/confirm?token=${encodeURIComponent(token)}`;
  const release = reserveDailySend(`verify:${addr}`, 5);
  if (!release) return Response.json({ error: "Too many links sent to this address today." }, { status: 429 });
  try {
    await sendMail({
      to: addr,
      subject: "Confirm your address for Knock test sends",
      text: `Open this link to let Knock send test emails to ${addr}:\n\n${link}\n\nThe link works for 20 minutes. Knock only ever sends test emails to the address you confirm here. If you did not ask for this, ignore this email.`,
    });
  } catch {
    release();
    return Response.json({ error: "The mail server refused the message. Check the SMTP settings." }, { status: 502 });
  }
  return Response.json({ mode: "sent" });
}
