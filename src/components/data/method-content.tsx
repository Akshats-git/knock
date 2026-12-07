import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, ChevronDown, Database, ListChecks, MailCheck, ShieldCheck, Wallet } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import contactAudit from "@/data/contact-audit.json";
import review from "@/data/contact-review.json";
import sample from "@/data/email-sample.json";
import hiringLeads from "@/data/hiring-leads.json";
import { EMAIL_BADGE, companies, companyById, facts, fmtDate, host, people, personById, sampleContacts } from "@/lib/data";
import type { Company, EmailStatus } from "@/lib/types";
import { MethodFacts } from "./method-facts";

const sections = [
  { id: "selection", label: "Startup selection", icon: ListChecks },
  { id: "email-verification", label: "Email verification", icon: MailCheck },
  { id: "costs", label: "Lookup costs", icon: Wallet },
  { id: "sources", label: "Source library", icon: Database },
  { id: "privacy", label: "Privacy", icon: ShieldCheck },
] as const;

const rubric = [
  { key: "engineering", label: "Engineering-heavy product", column: "Engineering", weight: 25 },
  { key: "teamSize", label: "Team size", column: "Team size", weight: 15 },
  { key: "momentum", label: "Momentum", column: "Momentum", weight: 20 },
  { key: "domain", label: "Domain interest", column: "Domain", weight: 20 },
  { key: "founderSignal", label: "Verifiable founder bios", column: "Founder bios", weight: 10 },
  { key: "location", label: "Location", column: "Location", weight: 10 },
] as const;

function rubricScore(company: Company) {
  let points = 0;
  let weightUsed = 0;
  for (const { key, weight } of rubric) {
    const rating = company.rubric[key];
    if (rating === null) continue;
    points += rating * weight;
    weightUsed += weight;
  }
  return Math.round((points / (5 * weightUsed)) * 100);
}

const scoredCompanies = companies.map((company) => ({ company, score: rubricScore(company) }))
  .sort((a, b) => b.score - a.score);
const founderFacts = facts.filter((fact) => fact.entity.startsWith("person:"));
const foundersWithBackground = new Set(
  founderFacts.filter((fact) => fact.type === "college" || fact.type === "past_employer").map((fact) => fact.entity),
).size;
const ycFacts = facts.filter((fact) => host(fact.sourceUrl) === "ycombinator.com").length;
const sourceFacts = facts.map((fact) => ({
  ...fact,
  subject: fact.entity.startsWith("person:") ? personById.get(fact.entity.slice(7))?.name : companyById.get(fact.entity.slice(8))?.name,
  source: host(fact.sourceUrl),
}));

const summary = sample.summary as typeof sample.summary & {
  verifier?: string | null;
  freeCreditsUsed?: { searches: number; verifications: number };
  verifierNote?: string | null;
};
const emailStatuses = Object.keys(EMAIL_BADGE).filter((status) => status !== "unchecked") as EmailStatus[];
const statusCounts = sampleContacts.reduce<Partial<Record<EmailStatus, number>>>((counts, contact) => {
  counts[contact.status] = (counts[contact.status] ?? 0) + 1;
  return counts;
}, {});

const prose = "max-w-[68ch] text-[15px] leading-[1.75] text-faded";
const textLink = "rounded-sm font-medium text-rose-deep underline decoration-rose/45 underline-offset-4 hover:decoration-current";
const tableHead = "border-b border-rule bg-inland text-left text-xs font-medium text-faded [&>th]:px-4 [&>th]:py-3 [&>th]:font-medium";
const tableRow = "border-b border-rule-soft last:border-0 [&>td]:px-4 [&>td]:py-3 [&>td]:align-top [&>th]:px-4 [&>th]:py-3 [&>th]:text-left [&>th]:font-medium";

export function MethodContent() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 pb-14 sm:px-6 md:px-10 md:pb-20">
      <header className="grid gap-7 rounded-[26px] border border-rule bg-inland p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center lg:gap-10 xl:p-10">
        <div>
          <h1 className="display max-w-[14ch] text-[clamp(2.4rem,5vw,4rem)] leading-[1.04]">The evidence behind Knock</h1>
          <p className="mt-4 max-w-[43ch] text-[16px] leading-relaxed text-faded">
            How we chose the startups, sourced the facts behind each match, and checked founder work emails.
          </p>
        </div>
        <dl aria-label="Shortlist at a glance" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-rule bg-rule">
          {[
            { value: companies.length, label: "Indian startups" },
            { value: people.length, label: "Founders" },
            { value: facts.length, label: "Sourced facts" },
            { value: foundersWithBackground, label: "Founders with a sourced college or employer", total: people.length },
          ].map(({ value, label, total }) => (
            <div key={label} className="flex flex-col-reverse justify-end gap-2 bg-sheet p-3.5 sm:p-5">
              <dt className="text-[12px] leading-snug text-faded sm:text-sm">{label}</dt>
              <dd className="display tabular text-[30px] text-rose-deep sm:text-[36px]">
                {value}{total && <span className="ml-1.5 font-sans text-[13px] font-medium tracking-normal text-faded">of {total}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-8 grid gap-9 lg:mt-12 lg:grid-cols-[176px_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        <nav aria-label="On this page" className="self-start lg:sticky lg:top-24">
          <p className="px-1 text-xs font-semibold text-faded lg:px-3">On this page</p>
          <ul className="mt-2 flex flex-wrap gap-1.5 lg:flex-col lg:gap-1">
            {sections.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a href={`#${id}`} className="group flex items-center gap-2 rounded-lg border border-rule bg-sheet px-2.5 py-2 text-xs font-medium hover:bg-rose-soft hover:text-rose-deep lg:border-transparent lg:bg-transparent lg:px-3 lg:text-sm">
                  <Icon size={15} aria-hidden className="shrink-0 text-rose-deep" />
                  {label}
                  <ArrowDown size={12} aria-hidden className="ml-auto hidden shrink-0 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block" />
                </a>
              </li>
            ))}
          </ul>
          <a href="https://docs.google.com/document/d/1dRPNCUPBBfwPMyaHLLJ2ywPWh4rycjpurHEL3st0UZk/edit" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 px-1 py-1.5 text-xs font-medium text-rose-deep hover:underline lg:mt-5 lg:w-full lg:border-t lg:border-rule lg:px-3 lg:pt-4">
            Methodology Doc <ArrowUpRight size={13} aria-hidden />
          </a>
        </nav>

        <div className="min-w-0 space-y-8 divide-y divide-rule sm:space-y-10">
          <MethodSection id="selection" title="How startups were selected">
            <p className={prose}>
              We hand-picked Indian startups using six criteria, from the engineering work to the quality of the available founder bios. The YC directory helped us discover companies, and {ycFacts} facts cite YC pages.
            </p>
            <p className={prose}>
              A recruiter spreadsheet surfaced Zocket, Haber, AgNext, Spyne and CureBay. Public sources support those entries. Their 13 founders went through the same mailbox check on 7 December.
            </p>
            <div className="space-y-2">
              <Disclosure title="Selection rubric and company scores">
                <p className={prose}>We scored each criterion from 0 to 5. When a source gives no team size, the table shows a dash and the remaining weights are rescaled.</p>
                <dl className="my-4 grid gap-x-5 gap-y-2 sm:grid-cols-2">
                  {rubric.map(({ key, label, weight }) => <Metric key={key} label={label} value={`${weight}%`} />)}
                </dl>
                <div tabIndex={0} role="region" aria-label="Company scores, scroll for all columns" className="overflow-x-auto rounded-lg border border-rule">
                  <table aria-label="Company selection scores" className="w-full min-w-[760px] text-sm">
                    <thead>
                      <tr className={tableHead}>
                        <th scope="col">Company</th>
                        <th scope="col">Score / 100</th>
                        {rubric.map(({ key, column }) => <th key={key} scope="col" className="text-center">{column}</th>)}
                        <th scope="col" className="min-w-48">Reason for selection</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scoredCompanies.map(({ company, score }) => (
                        <tr key={company.id} className={tableRow}>
                          <th scope="row">
                            {company.name}
                            <div className="mt-0.5 text-xs font-normal text-faded">{company.city}{company.yc && `, YC ${company.yc}`}</div>
                          </th>
                          <td className="tabular text-right font-semibold">{score}</td>
                          {rubric.map(({ key }) => (
                            <td key={key} className="tabular text-center text-faded">{company.rubric[key] ?? <span aria-label="Unknown">–</span>}</td>
                          ))}
                          <td className="text-faded">{company.whySelected}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Disclosure>
              <Disclosure title="Hiring lead checks">
                <p className={prose}>A role counts toward the hiring filter and ranking when it has an employer application path checked within 30 days. The 7 December review found seven qualifying listings, including four internships.</p>
                <p className={`mt-2 ${prose}`}>Wellfound and LinkedIn surfaced two companies. We checked the roles and founders against the employer or its investor.</p>
                <ul className="mt-4 space-y-4 divide-y divide-rule">
                  {hiringLeads.map((lead) => {
                    const person = personById.get(lead.personId)!;
                    const company = companyById.get(person.companyId)!;
                    return (
                      <li key={lead.personId} className="pb-4 last:pb-0">
                        <p className="font-semibold">{company.name}</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-faded">{lead.hiringObservation} {lead.observation} Mailbox acceptance is unknown.</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                          <a className={textLink} href={lead.discoveryUrl}>{lead.channel} lead</a>
                          <a className={textLink} href={lead.hiringSourceUrl}>Employer listing</a>
                          <a className={textLink} href={lead.sourceUrl}>Contact evidence</a>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Disclosure>
            </div>
          </MethodSection>

          <MethodSection id="email-verification" title="How founder emails were checked">
            <EmailResults />
          </MethodSection>

          <MethodSection id="costs" title="Cost per 1,000 founder lookups">
            <p className={prose}>The sample spent $0 through Hunter’s free API. These vendor estimates are from 6 December 2026.</p>
            <dl className="grid divide-y divide-rule overflow-hidden rounded-xl border border-rule bg-sheet sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                { price: "$0", label: "Public sources and format guesses" },
                { price: "About $8", label: "One mailbox check per candidate" },
                { price: "$49", label: "One month of Hunter search and verification" },
              ].map(({ price, label }) => (
                <div key={label} className="flex flex-col-reverse items-start justify-end gap-2 px-4 py-4 sm:p-5">
                  <dt className="text-sm leading-snug text-faded">{label}</dt>
                  <dd className="display text-[25px] text-rose-deep">{price}</dd>
                </div>
              ))}
            </dl>
            <p className={prose}><strong className="font-semibold text-ink">Manual review.</strong> At two minutes per founder, 1,000 lookups take 33 hours and 20 minutes. At ₹300 per hour, that’s ₹10,000.</p>
          </MethodSection>

          <MethodSection id="sources" title="Source library">
            <p className={prose}>Browse {founderFacts.length} founder facts and {facts.length - founderFacts.length} company facts. Open any record to see its excerpt, checked date, and original source.</p>
            <MethodFacts facts={sourceFacts} />
            <Disclosure title="How the facts were sourced">
              <p className={prose}>We wrote company descriptions in our own words and sourced founder facts from company pages, founder profiles and blogs, and press coverage. A team fact can support a founder match when the source names that founder. We rechecked the original dataset on {fmtDate("2026-12-06")}.</p>
            </Disclosure>
          </MethodSection>

          <MethodSection id="privacy" title="Privacy and sending">
            <p className={prose}>Knock treats guessed founder addresses as personal data and keeps founder addresses out of the app and public repository. The app shows the evidence behind each contact status. Test emails go only to your own verified address, with daily sending capped.</p>
            <p className={prose}>India’s Digital Personal Data Protection Act 2023 and the rules notified in November 2025 inform this approach. A production version would honour opt-outs and deletion requests and record each one.</p>
          </MethodSection>
        </div>
      </div>
    </div>
  );
}

function MethodSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-4 pb-8 last:pb-0 sm:pb-10">
      <h2 id={`${id}-title`} className="display text-[28px] leading-[1.1] sm:text-[36px]">{title}</h2>
      {children}
    </section>
  );
}

function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group rounded-xl border border-rule bg-sheet">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-semibold hover:bg-inland group-open:rounded-b-none [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown size={17} aria-hidden className="shrink-0 text-rose-deep transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-rule p-4 sm:p-5">{children}</div>
    </details>
  );
}

function Metric({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-3 text-sm">
      <dt className="text-faded">{label}</dt>
      <dd className="tabular shrink-0 text-right font-medium">{value}</dd>
    </div>
  );
}

function EmailResults() {
  const { freeCreditsUsed: credits } = summary;
  const publishedOrAccepted = (statusCounts["source-confirmed"] ?? 0) + (statusCounts["smtp-verified"] ?? 0);
  const coverage = Math.round((publishedOrAccepted / summary.founders) * 100);

  return (
    <>
      <p className={prose}>
        In the {fmtDate(summary.runDate)} sample and its source reviews, <strong className="font-semibold text-ink">{publishedOrAccepted} of {summary.founders} founders ({coverage}%)</strong> had a published work address or a candidate mailbox accepted by a mail server. We checked {summary.domains} domains and sent zero emails to founders.
      </p>
      <dl className="divide-y divide-rule-soft overflow-hidden rounded-xl border border-rule bg-sheet">
        {emailStatuses.filter(status => statusCounts[status]).map((status) => {
          const { label, tone, help } = EMAIL_BADGE[status];
          return (
            <div key={status} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 px-4 py-3 sm:grid-cols-[145px_minmax(0,1fr)_auto] sm:px-5">
              <dt><Chip tone={tone} className="text-ink!">{label}</Chip></dt>
              <dd className="col-span-2 row-start-2 text-sm leading-relaxed text-faded sm:col-span-1 sm:col-start-2 sm:row-start-1">{help}</dd>
              <dd className="tabular col-start-2 row-start-1 min-w-6 text-right text-lg font-semibold sm:col-start-3">{statusCounts[status] ?? 0}<span className="sr-only"> founders</span></dd>
            </div>
          );
        })}
      </dl>
      <div className="space-y-2">
        <Disclosure title="20-founder contact audit">
          <p className={prose}>We selected ten server-accepted candidates and ten catch-all cases across distinct domains within each group before looking for published evidence. The review corroborated one accepted candidate and found named work addresses for two catch-all cases. It used zero verifier credits.</p>
          <ul className="mt-4 space-y-3 divide-y divide-rule">
            {contactAudit.entries.map(entry => (
              <li key={entry.personId} className="pb-3 text-sm last:pb-0">
                <p className="font-semibold">{personById.get(entry.personId)?.name}</p>
                <p className="mt-1 leading-relaxed text-faded">{entry.observation}</p>
                <a className={`mt-1 inline-flex items-center gap-1 ${textLink}`} href={entry.sourceUrl} target="_blank" rel="noreferrer">
                  {host(entry.sourceUrl)} <ArrowUpRight size={13} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </Disclosure>
        <Disclosure title="Lookup process and domain results">
          <p className={prose}>
            We looked up each domain’s MX record, scanned company pages for published addresses while respecting robots.txt, then learned address formats and generated candidates. An MX record establishes the domain’s mail route.
          </p>
          <p className={`mt-2 ${prose}`}>
            {summary.smtpChecks
              ? "Direct SMTP mailbox checks ran over port 25."
              : summary.verifier === "hunter"
                ? credits?.searches === 0
                  ? "With outbound port 25 blocked, Hunter’s free verifier checked the best candidate. It tried a second format after a rejection and skipped other founders when the domain proved catch-all."
                  : "With outbound port 25 blocked, Hunter’s free plan learned address formats through domain search and checked the best candidate against the mail server."
                : "Outbound port 25 was blocked on the connection used for this run, leaving mailbox acceptance untested."}
            {summary.verifierNote && ` The verifier stopped early because ${summary.verifierNote}.`}
          </p>
          <dl className="my-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
            <Metric label="Domains with published addresses" value={`${summary.domainsWithPublishedAddress} of ${summary.domains}`} />
            <Metric label="Domains with a learned format" value={`${summary.domainsWithLearnedPattern} of ${summary.domains}`} />
            <Metric label="Catch-all domains" value={sample.domains.filter((domain) => domain.catchAll === true).length} />
            <Metric label="Machine time per domain" value={`${summary.avgSecondsPerDomain} s`} />
            <Metric label="Google Workspace domains" value={summary.providers["google-workspace"]} />
            <Metric label="Microsoft 365 domains" value={summary.providers["microsoft-365"]} />
            {credits && <Metric label="Free-plan verifier usage" value={`${credits.verifications} checks, ${credits.searches} searches`} />}
            <Metric label="Paid credits used" value="0" />
          </dl>
          <div tabIndex={0} role="region" aria-label="Email domains, scroll for all columns" className="overflow-x-auto rounded-lg border border-rule">
            <table aria-label="Email lookup results by domain" className="w-full min-w-[580px] text-sm">
              <thead>
                <tr className={tableHead}>
                  <th scope="col">Domain</th>
                  <th scope="col">Mail provider</th>
                  <th scope="col" className="text-right">Published</th>
                  <th scope="col">Learned format</th>
                  <th scope="col">Shared inboxes seen</th>
                </tr>
              </thead>
              <tbody>
                {sample.domains.map((domain) => (
                  <tr key={domain.domain} className={tableRow}>
                    <th scope="row">{domain.domain}</th>
                    <td className="text-faded">{domain.mxProvider.replaceAll("-", " ")}</td>
                    <td className="tabular text-right">{domain.publishedAddresses}</td>
                    <td className="text-faded">{domain.learnedPattern ?? "None"}</td>
                    <td className="text-faded">{domain.roleAddresses.join(", ") || "None"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Disclosure>
        <Disclosure title={`Follow-up source review · ${fmtDate(review.checkedAt)}`}>
          <p className={prose}>The automated snapshot recorded {summary.byStatus["source-confirmed"] ?? 0} published addresses before manual source evidence was included. The six-case follow-up found three named work addresses and three shared inboxes. All six domains had mail servers. Concurrent DNS lookups took {review.dnsWallMilliseconds / 1000} seconds, excluding research time, and used zero verifier credits.</p>
          <ul className="mt-4 space-y-3 divide-y divide-rule">
            {review.entries.map((entry) => (
              <li key={entry.personId} className="pb-3 text-sm last:pb-0">
                <p className="font-semibold">{personById.get(entry.personId)?.name}</p>
                <p className="mt-1 leading-relaxed text-faded">{entry.observation}</p>
                <a className={`mt-1 inline-flex items-center gap-1 ${textLink}`} href={entry.sourceUrl} target="_blank" rel="noreferrer">
                  {host(entry.sourceUrl)} <ArrowUpRight size={13} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </Disclosure>
      </div>
    </>
  );
}
