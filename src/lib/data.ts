import { companies, facts, people } from "@/data/seed";
import contactAudit from "@/data/contact-audit.json";
import contactReview from "@/data/contact-review.json";
import contactsJson from "@/data/contacts.json";
import hiringLeads from "@/data/hiring-leads.json";
import pageReview from "@/data/page-review.json";
import type { ContactStatus, EmailStatus, Fact } from "./types";

// Published identity evidence can coexist with a mailbox result from the saved run.
const publishedReviews: {
  personId: string;
  sourceUrl: string;
  observation: string;
  checkedAt: string;
  publishedPattern?: string | null;
}[] = [
  ...contactReview.entries.filter(row => row.outcome === "published").map(row => ({ ...row, checkedAt: contactReview.checkedAt })),
  ...hiringLeads,
  ...pageReview.entries.filter(row => row.outcome === "published"),
  ...contactAudit.entries.filter(row => row.outcome === "published").map(row => ({ ...row, checkedAt: contactAudit.checkedAt })),
];
export const sampleContacts: ContactStatus[] = (contactsJson as ContactStatus[]).map(contact => {
  if (contact.status === "source-confirmed" && contact.method.startsWith("published on https://")) {
    return { ...contact, sourceUrl: contact.method.slice("published on ".length), sourceCheckedAt: contact.checkedAt };
  }
  const review = publishedReviews.find(r => r.personId === contact.personId);
  if (!review) return contact;
  const mailbox =
    contact.status === "smtp-verified" ? " The saved Hunter run also accepted the candidate."
    : contact.status === "catch-all" ? " The domain accepts any address, so a mailbox check cannot confirm it."
    : contact.status === "not-found" ? " The saved verifier run rejected the candidates it checked."
    : "";
  return {
    ...contact, status: "source-confirmed", method: review.observation + mailbox,
    sourceUrl: review.sourceUrl, sourceCheckedAt: review.checkedAt,
    pattern: review.publishedPattern === undefined ? contact.pattern : review.publishedPattern,
  };
});
export const contacts: ContactStatus[] = [
  ...sampleContacts,
  ...hiringLeads.filter(lead => !sampleContacts.some(contact => contact.personId === lead.personId)).map((lead): ContactStatus => ({
    personId: lead.personId, status: "source-confirmed", method: lead.observation, sourceUrl: lead.sourceUrl,
    pattern: null, mxProvider: null, checkedAt: lead.checkedAt, sourceCheckedAt: lead.checkedAt,
  })),
];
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

export type EmailAvailability = EmailStatus | "unchecked";

export const EMAIL_BADGE: Record<EmailAvailability, { label: string; tone: "green" | "amber" | "plain" | "red"; help: string }> = {
  "source-confirmed": { label: "Source-confirmed", tone: "green", help: "A published source names the founder and lists their work address. Current mailbox delivery is untested." },
  "smtp-verified": { label: "Mailbox accepted", tone: "green", help: "The mail server accepted the candidate address during verification. Who owns it and whether mail reaches the inbox remain unconfirmed." },
  "catch-all": { label: "Catch-all", tone: "amber", help: "The domain accepts any address, so the mailbox cannot be confirmed." },
  inconclusive: { label: "Inconclusive", tone: "amber", help: "The verifier could not give a conclusive answer for at least one candidate." },
  "pattern-guess": { label: "Pattern guess", tone: "plain", help: "Built from the most common founder format. Unverified." },
  "not-found": { label: "Not found", tone: "red", help: "The verifier rejected the candidates checked, or there was no candidate to check." },
  unchecked: { label: "Unchecked", tone: "plain", help: "The founder is in the shortlist. Their work email has yet to be checked." },
};

/** What a student can do when the address cannot be confirmed. Null when no step is needed. */
export function contactNextStep(status: EmailAvailability, name: string, domain: string, hiringUrl?: string) {
  if (status === "source-confirmed") return null;
  const search = `https://www.google.com/search?q=${encodeURIComponent(`"${name}" "@${domain}"`)}`;
  const first = name.split(" ")[0];
  const apply = hiringUrl ? ", or apply through the company's hiring page" : "";
  const text =
    status === "catch-all"
      ? `${domain} accepts mail for arbitrary recipients. Check for an address ${first} has published before sending${apply}.`
      : `Look for an address ${first} has published${apply}.`;
  return { text, search, hiringUrl };
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
