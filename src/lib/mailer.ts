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
const sent = new Map<string, number>();
let countedDay = "";
export function reserveDailySend(email: string, cap = 20): (() => void) | null {
  const day = new Date().toISOString().slice(0, 10);
  if (countedDay !== day) {
    sent.clear();
    countedDay = day;
  }
  const n = sent.get(email) ?? 0;
  if (n >= cap) return null;
  sent.set(email, n + 1);
  return () => { if (countedDay === day) sent.set(email, (sent.get(email) ?? 1) - 1); };
}
