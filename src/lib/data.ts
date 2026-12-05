import { companies, facts, people } from "@/data/seed";
import contactsJson from "@/data/contacts.json";
import type { ContactStatus, EmailStatus, Fact } from "./types";

export const contacts = contactsJson as ContactStatus[];
export { companies, facts, people };

export const factsFor = (entity: Fact["entity"]) => facts.filter((f) => f.entity === entity);
export const factById = new Map(facts.map((f) => [f.id, f]));
export const personById = new Map(people.map((p) => [p.id, p]));
export const companyById = new Map(companies.map((c) => [c.id, c]));

export function host(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export const EMAIL_BADGE: Record<EmailStatus, { label: string; tone: "green" | "amber" | "plain" | "red"; help: string }> = {
  "source-confirmed": { label: "Source-confirmed", tone: "green", help: "The address pattern is published on the company's own site." },
  "smtp-verified": { label: "SMTP-verified", tone: "green", help: "The mail server accepted this mailbox; nothing was sent." },
  "catch-all": { label: "Catch-all", tone: "amber", help: "The domain accepts any address, so the mailbox cannot be confirmed." },
  "pattern-guess": { label: "Pattern guess", tone: "plain", help: "Built from the most common founder format. Unverified." },
  "not-found": { label: "Not found", tone: "red", help: "No address could be found or checked." },
};

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
