import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

export const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

let transport: Transporter | null = null;
function getTransport() {
  if (!transport)
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  return transport;
}

export async function sendMail(opts: { to: string; subject: string; text: string; attachments?: { filename: string; content: Buffer; contentType: string }[] }) {
  return getTransport().sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, ...opts });
}

/** Best-effort per-address cap. Resets when the function instance recycles; fine for a demo. */
const sent = new Map<string, { day: string; n: number }>();
export function underDailyCap(email: string, cap = 20) {
  const day = new Date().toISOString().slice(0, 10);
  const cur = sent.get(email);
  const n = cur?.day === day ? cur.n : 0;
  if (n >= cap) return false;
  sent.set(email, { day, n: n + 1 });
  return true;
}
