"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Chip } from "@/components/ui";
import CountUp from "@/components/reactbits/CountUp";
import { EMAIL_BADGE, companies, sampleContacts, facts, fmtDate, host, people, personById, companyById } from "@/lib/data";
import review from "@/data/contact-review.json";
import hiringLeads from "@/data/hiring-leads.json";
import sample from "@/data/email-sample.json";
import type { Company } from "@/lib/types";

const W = { engineering: 25, teamSize: 15, momentum: 20, domain: 20, founderSignal: 10, location: 10 } as const;
/** Weighted 0-100. A criterion with no source (null) is left out and the remaining weights are rescaled. */
const rubricScore = (c: Company) => {
  const known = (Object.keys(W) as (keyof typeof W)[]).filter((k) => c.rubric[k] !== null);
  const total = known.reduce((s, k) => s + W[k], 0);
  return Math.round(known.reduce((s, k) => s + (W[k] * (c.rubric[k] as number)) / 5, 0) * (100 / total));
};

/** The data and method write-up. Rendered inside the app and on the public /method page. */
export function MethodContent() {
  const [q, setQ] = useState("");
  const personFacts = facts.filter((f) => f.entity.startsWith("person:"));
  const withBg = people.filter((p) => facts.some((f) => f.entity === `person:${p.id}` && (f.type === "college" || f.type === "past_employer"))).length;
  const byStatus = sampleContacts.reduce<Record<string, number>>((m, c) => ((m[c.status] = (m[c.status] ?? 0) + 1), m), {});
  const s = sample.summary as typeof sample.summary & { verifier?: string | null; freeCreditsUsed?: { searches: number; verifications: number }; verifierNote?: string | null };
  const usedHunter = s.verifier === "hunter";
  const credits = s.freeCreditsUsed;
  const shown = facts.filter((f) => {
    if (!q) return true;
    const who = f.entity.startsWith("person:") ? personById.get(f.entity.slice(7))?.name : companyById.get(f.entity.slice(8))?.name;
    return `${who} ${f.value} ${f.type}`.toLowerCase().includes(q.toLowerCase());
  });

  return (
    <div className="pb-16">
      <div className="space-y-14 px-4 md:px-10">
        <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-rule-soft shadow-panel sm:grid-cols-4">
          {[
            [companies.length, "companies, chosen by hand", null],
            [people.length, "founders", null],
            [facts.length, "facts, each with a source link", null],
            [withBg, "founders with a sourced college or employer", people.length],
          ].map(([v, l, of]) => (
            <div key={String(l)} className="bg-sheet px-5 py-4">
              <div className="display tabular text-[34px] text-rose-deep dark:text-rose"><CountUp to={Number(v)} duration={1.2} />{of !== null && <span className="text-faded"> of {of}</span>}</div>
              <div className="text-[12.5px] text-faded">{l}</div>
            </div>
          ))}
        </section>

        <section className="max-w-3xl">
          <h2 className="display text-[28px]">How the list was built</h2>
          <div className="mt-3 space-y-3 text-[15px] leading-[1.7]">
            <p>
              The YC directory helped identify companies. Of the {facts.length} sourced facts, {facts.filter(f => /^(www\.)?ycombinator\.com$/.test(new URL(f.sourceUrl).hostname)).length} cite YC pages. Company descriptions are written in our own words.
              Founder facts come from the company&apos;s own pages, founders&apos; own profiles and blogs, and press coverage (TechCrunch, Inc42, YourStory, Entrepreneur India and others).
              Wellfound and LinkedIn supplied two hiring leads. Each role and founder was checked against the employer or its investor. Team size stays blank when the source gives no figure.
            </p>
            <p>
              A recruiter spreadsheet surfaced Zocket, Haber, AgNext, Spyne and CureBay. Public sources support each company and founder entry. The spreadsheet contributed company leads only, and the new founders&apos; work emails are unchecked.
            </p>
            <p>
              A role counts toward the hiring filter and ranking only if it has an employer application path and was checked within the past 30 days. The 7 December review found seven such listings, including four internships.
            </p>
            <p className="text-faded">
              The original seed was re-checked on {fmtDate("2026-12-06")}. Each fact has an excerpt from the source and its own checked date. A fact about a team can support a match with a founder when the source identifies that founder.
              {` ${personFacts.length}`} founder facts and {facts.length - personFacts.length} company facts in total.
            </p>
          </div>
          <ul className="mt-4 space-y-3 text-[14px] leading-relaxed">
            {hiringLeads.map(lead => {
              const person = personById.get(lead.personId)!;
              const company = companyById.get(person.companyId)!;
              return <li key={lead.personId}>
                <strong>{company.name}.</strong> {lead.hiringObservation} {lead.observation} Mailbox acceptance is unknown.{" "}
                <a className="underline" href={lead.discoveryUrl}>{lead.channel} lead</a>{" · "}
                <a className="underline" href={lead.hiringSourceUrl}>Employer listing</a>{" · "}
                <a className="underline" href={lead.sourceUrl}>Contact evidence</a>
              </li>;
            })}
          </ul>
        </section>

        <section>
          <h2 className="display text-[28px]">Selection rubric</h2>
          <p className="mt-1 text-[13px] text-faded">
            Engineering-heavy product 25%, team size 15%, momentum 20%, domain interest 20%, founder bios you can verify 10%, location 10%. Each scored 0 to 5. A dash means no source states it, so that criterion is left out and the others are rescaled.
          </p>
          <div className="mt-3 overflow-x-auto rounded-xl bg-sheet shadow-panel">
            <table className="w-full min-w-[760px] text-[13px]">
              <thead>
                <tr className="border-b border-rule text-left text-[12px] text-faded">
                  <th className="px-3 py-2 font-normal">Company</th>
                  <th className="px-2 py-2 text-right font-normal">Score</th>
                  <th className="px-2 py-2 text-center font-normal" title="Engineering">Eng</th>
                  <th className="px-2 py-2 text-center font-normal">Team</th>
                  <th className="px-2 py-2 text-center font-normal">Mom.</th>
                  <th className="px-2 py-2 text-center font-normal">Domain</th>
                  <th className="px-2 py-2 text-center font-normal">Bios</th>
                  <th className="px-2 py-2 text-center font-normal">Loc.</th>
                  <th className="px-3 py-2 font-normal">Why it is in the list</th>
                </tr>
              </thead>
              <tbody>
                {[...companies].sort((a, b) => rubricScore(b) - rubricScore(a)).map((c) => (
                  <tr key={c.id} className="border-b border-rule-soft last:border-0">
                    <td className="px-3 py-2">
                      <div className="font-medium">{c.name}</div>
                      <div className="text-[12px] text-faded">{c.city}{c.yc ? `, YC ${c.yc}` : ""}</div>
                    </td>
                    <td className="tabular px-2 py-2 text-right font-semibold">{rubricScore(c)}</td>
                    {(Object.keys(W) as (keyof typeof W)[]).map((k) => (
                      <td key={k} className="tabular px-2 py-2 text-center text-faded" title={c.rubric[k] === null ? "Unknown: no source states it" : undefined}>{c.rubric[k] ?? "–"}</td>
                    ))}
                    <td className="px-3 py-2 text-faded">{c.whySelected}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="display text-[28px]">Founder email sample, measured</h2>
          <p className="mt-1 max-w-3xl text-[13px] text-faded">
            The waterfall ran on the {s.founders} founders in the {fmtDate(s.runDate)} sample: MX lookup, then addresses published on the company&apos;s own pages (robots.txt respected), then
            format learning and candidate generation.{" "}
            {s.smtpChecks
              ? "SMTP mailbox checks ran directly over port 25."
              : usedHunter
                ? credits && credits.searches === 0
                  ? "Port 25 is blocked on the connection used, so the mailbox checks ran through Hunter's free-plan verifier instead. It asked each mail server about the best candidate, tried a second format only after a rejection, and skipped the other founders once a domain proved catch-all."
                  : "Port 25 is blocked on the connection used, so the SMTP checks ran through Hunter's free plan instead: its domain search learned each company's address format, and its verifier asked the mail server about the best candidate."
                : "SMTP mailbox checks need outbound port 25, which was blocked on the connection used, so no address was SMTP-verified in this run."}{" "}
            Nothing was ever sent to a founder.
          </p>
          <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
            <div className="rounded-xl bg-sheet p-5 shadow-panel">
              <dl className="space-y-1.5 text-[13px]">
                <Row k="Founders tried" v={s.founders} />
                <Row k="Domains" v={s.domains} />
                {(Object.keys(EMAIL_BADGE) as (keyof typeof EMAIL_BADGE)[]).filter((st) => st !== "unchecked").map((st) => (
                  <Row key={st} k={<Chip tone={EMAIL_BADGE[st].tone}>{EMAIL_BADGE[st].label}</Chip>} v={byStatus[st] ?? 0} />
                ))}
                <Row k="Domains publishing any address" v={`${s.domainsWithPublishedAddress} of ${s.domains}`} />
                <Row k="Domains where the format was learned" v={`${s.domainsWithLearnedPattern} of ${s.domains}`} />
                <Row k="Domains confirmed catch-all" v={sample.domains.filter((d) => d.catchAll === true).length} />
                <Row k="Mail on Google Workspace" v={(s.providers as Record<string, number>)["google-workspace"] ?? 0} />
                <Row k="Mail on Microsoft 365" v={(s.providers as Record<string, number>)["microsoft-365"] ?? 0} />
                <Row k="Machine time per domain" v={`${s.avgSecondsPerDomain} s`} />
                {credits && <Row k="Free verifier credits used" v={`${credits.verifications} checks, ${credits.searches} searches`} />}
                <Row k="Paid credits used" v="0" />
              </dl>
              <p className="mt-3 text-[12px] text-faded">
                Published or accepted by the mail server: {Math.round((((byStatus["source-confirmed"] ?? 0) + (byStatus["smtp-verified"] ?? 0)) / s.founders) * 100)}%.{" "}
                {(byStatus["pattern-guess"] ?? 0) > 0 && `${byStatus["pattern-guess"]} addresses remain pattern guesses. Their mailbox status is unknown.`}
                {s.verifierNote && ` The verifier stopped early: ${s.verifierNote}.`}
              </p>
            </div>
            <div className="overflow-x-auto rounded-xl bg-sheet shadow-panel">
              <table className="w-full min-w-[560px] text-[13px]">
                <thead>
                  <tr className="border-b border-rule text-left text-[12px] text-faded">
                    <th className="px-3 py-2 font-normal">Domain</th>
                    <th className="px-2 py-2 font-normal">Mail provider</th>
                    <th className="px-2 py-2 text-right font-normal">Published</th>
                    <th className="px-2 py-2 font-normal">Learned format</th>
                    <th className="px-3 py-2 font-normal">Role inboxes seen</th>
                  </tr>
                </thead>
                <tbody>
                  {sample.domains.map((d) => (
                    <tr key={d.domain} className="border-b border-rule-soft last:border-0">
                      <td className="px-3 py-1.5">{d.domain}</td>
                      <td className="px-2 py-1.5 text-faded">{d.mxProvider.replace("-", " ")}</td>
                      <td className="tabular px-2 py-1.5 text-right">{d.publishedAddresses}</td>
                      <td className="px-2 py-1.5">{d.learnedPattern ?? <span className="text-faded">none</span>}</td>
                      <td className="px-3 py-1.5 text-faded">{d.roleAddresses.join(", ") || "none"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="mt-4 max-w-3xl rounded-xl bg-sheet p-5 text-[13px] shadow-panel">
            <h3 className="font-semibold">Follow-up source review · {fmtDate(review.checkedAt)}</h3>
            <p className="mt-1 text-faded">
              The initial run recorded {s.byStatus["source-confirmed"] ?? 0} published addresses. For the follow-up, six candidate addresses at six companies were chosen for manual review.
              Three publisher pages identified a named work address. Three yielded only a shared inbox. All six domains advertised mail servers.
              Concurrent DNS lookups took {review.dnsWallMilliseconds / 1000} seconds, excluding research time. No verifier credits were used.
            </p>
            <ul className="my-3 space-y-2">
              {review.entries.map(r => <li key={r.personId}><a href={r.sourceUrl} target="_blank" rel="noreferrer" className="font-medium underline">{personById.get(r.personId)?.name}</a> — {r.observation}</li>)}
            </ul>
            <h3 className="font-semibold">Projected cost per 1,000 founders</h3>
            <p className="mt-1 text-faded">
              The sample spent $0 through Hunter&apos;s free API. The 6 December planning estimates per 1,000 founders are $0 in vendor fees for public sources and guesses, about $8 for one check per candidate, and $49 for a month of Hunter search and verification. Separately, two minutes of review per founder would take 33 hours 20 minutes, or ₹10,000 at ₹300 per hour.
            </p>
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="display text-[28px]">Every fact</h2>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Filter facts"
              aria-label="Filter facts"
              className="h-9 w-full rounded-full bg-sheet px-4 text-[13.5px] shadow-[inset_0_0_0_1px_var(--rule)] outline-none focus:shadow-[inset_0_0_0_2px_var(--rose)] sm:w-64"
            />
          </div>
          <ul className="mt-3 divide-y divide-rule-soft rounded-xl bg-sheet shadow-panel">
            {shown.map((f) => {
              const who = f.entity.startsWith("person:") ? personById.get(f.entity.slice(7))?.name : companyById.get(f.entity.slice(8))?.name;
              return (
                <li key={f.id} className="grid gap-1 px-3 py-2 text-[13px] sm:grid-cols-[180px_100px_minmax(0,1fr)_160px] sm:gap-3">
                  <span className="font-medium">{who}</span>
                  <span className="text-faded">{f.type.replace("_", " ")}</span>
                  <span>{f.value}</span>
                  <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 truncate text-faded underline decoration-rule underline-offset-2 hover:text-ink">
                    {host(f.sourceUrl)} <ExternalLink size={11} className="shrink-0" />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="max-w-3xl">
          <h2 className="display text-[28px]">Privacy and the law</h2>
          <p className="mt-3 text-[15px] leading-[1.7]">
            India&apos;s Digital Personal Data Protection Act 2023 is being phased in under the DPDP Rules notified in November 2025. As we read it, the Act does not cover personal data that
            a person has made public themselves; a guessed founder address was not published by the founder, so Knock treats it as personal data. Addresses are never in the public repo or
            this page, the app shows only how sure we are of each one, test mode sends only to your own confirmed address, and sending volume is capped. A production version would honour
            opt-outs and deletion requests and keep a record of each. The exemption wording should be checked against the Act before relying on this summary.
          </p>
        </section>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: React.ReactNode; v: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-faded">{k}</dt>
      <dd className="tabular font-medium">{v}</dd>
    </div>
  );
}
