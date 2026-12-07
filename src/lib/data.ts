import { companies, facts, people } from "@/data/seed";
import contactReview from "@/data/contact-review.json";
import contactsJson from "@/data/contacts.json";
import hiringLeads from "@/data/hiring-leads.json";
import pageReview from "@/data/page-review.json";
import type { ContactStatus, EmailStatus, Fact } from "./types";

// Keep the pipeline snapshot reproducible. A published source outranks a guess or a mailbox check,
// and the check's result stays in the method text. A mailbox rejection keeps its own status.
const publishedReviews = [
  ...contactReview.entries.filter(row => row.outcome === "published").map(row => ({ ...row, checkedAt: contactReview.checkedAt })),
  ...hiringLeads,
  ...pageReview.entries.filter(row => row.outcome === "published"),
];
export const sampleContacts: ContactStatus[] = (contactsJson as ContactStatus[]).map(contact => {
  if (contact.status === "source-confirmed" && contact.method.startsWith("published on https://")) {
    return { ...contact, sourceUrl: contact.method.slice("published on ".length) };
  }
  const review = publishedReviews.find(r => r.personId === contact.personId);
  if (!review || contact.status === "not-found") return contact;
  const mailbox =
    contact.status === "smtp-verified" ? " Hunter's verifier also accepted the mailbox."
    : contact.status === "catch-all" ? " The domain accepts any address, so a mailbox check cannot confirm it."
    : "";
  return { ...contact, status: "source-confirmed", method: review.observation + mailbox, sourceUrl: review.sourceUrl, checkedAt: review.checkedAt };
});
export const contacts: ContactStatus[] = [
  ...sampleContacts,
  ...hiringLeads.filter(lead => !sampleContacts.some(contact => contact.personId === lead.personId)).map((lead): ContactStatus => ({
    personId: lead.personId, status: "source-confirmed", method: lead.observation, sourceUrl: lead.sourceUrl,
    pattern: null, mxProvider: null, checkedAt: lead.checkedAt,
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
  "source-confirmed": { label: "Source-confirmed", tone: "green", help: "A founder or company publisher listed the address. Current mailbox delivery is untested." },
  "smtp-verified": { label: "Mailbox accepted", tone: "green", help: "A verifier asked the mail server, which accepted this exact mailbox (Hunter's verifier for this sample). Nothing was sent, and acceptance is not proof of delivery." },
  "catch-all": { label: "Catch-all", tone: "amber", help: "The domain accepts any address, so the mailbox cannot be confirmed." },
  "pattern-guess": { label: "Pattern guess", tone: "plain", help: "Built from the most common founder format. Unverified." },
  "not-found": { label: "Not found", tone: "red", help: "No address could be found or checked." },
  unchecked: { label: "Unchecked", tone: "plain", help: "The founder is in the shortlist. Their work email has yet to be checked." },
};

/** What a student can do when the address cannot be confirmed. Null when no step is needed. */
export function contactNextStep(status: EmailAvailability, name: string, companyId: string, domain: string) {
  if (status === "source-confirmed" || status === "smtp-verified") return null;
  const hiring = facts.find((f) => f.entity === `company:${companyId}` && f.type === "hiring");
  const search = `https://www.google.com/search?q=${encodeURIComponent(`"${name}" "@${domain}"`)}`;
  const first = name.split(" ")[0];
  const apply = hiring ? ", or apply through the company's hiring page" : "";
  const text =
    status === "catch-all"
      ? `${domain} accepts mail for any address, so a wrong guess would not bounce. It would simply go unread. Check for an address ${first} has published before sending${apply}.`
      : status === "not-found"
        ? `The mail server rejected every format tried. Look for an address ${first} has published${apply}.`
        : `Look for an address ${first} has published${apply}.`;
  return { text, search, hiringUrl: hiring?.sourceUrl ?? null };
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
