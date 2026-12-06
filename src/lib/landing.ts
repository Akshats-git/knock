import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import sample from "@/data/email-sample.json";
import { companies, companyById, contacts, facts, host, people, personById } from "@/lib/data";
import { commonGround, rankFounders } from "@/lib/score";
import { buildPack, checkBody, splitSentences, templateDraft } from "@/lib/draft";

/** paragraphs -> lines -> sentences, each with its citation numbers */
export type LetterParagraphs = { text: string; marks: number[] }[][][];
export interface SampleLetter { subject: string; paragraphs: LetterParagraphs; notes: { n: number; label: string; source: string }[]; to: string; company: string; from: string }

/** The landing's sample: a real template draft from Riya (sample student) to a real founder, with real citations. */
export function sampleLetter(): SampleLetter {
  const user = SAMPLE_PROFILES.riya;
  const person = personById.get("pranay-prateek")!;
  const company = companyById.get(person.companyId)!;
  const hook = commonGround(user, person, company, facts).signals[0] ?? null;
  const pack = buildPack(user, person, company, facts);
  const { subject, body } = templateDraft({ user, person, company, hook, ask: "internship", pack, kind: "first" });
  const checked = checkBody(body, pack, [user.name, person.name, "Pranay", "Riya"]);
  const markers = new Map<string, number>();
  for (const s of checked) for (const id of s.factIds) if (!markers.has(id)) markers.set(id, markers.size + 1);
  const marksFor = (t: string) => {
    const c = checked.find((x) => x.text === t);
    return c ? [...new Set(c.factIds.map((id) => markers.get(id)!))].sort((a, b) => a - b) : [];
  };
  const paragraphs: LetterParagraphs = body.split(/\n\n+/).map((para) => para.split("\n").map((line) => splitSentences(line).map((t) => ({ text: t, marks: marksFor(t) }))));
  const notes = [...markers.entries()].map(([id, n]) => {
    const p = pack.find((x) => x.id === id)!;
    return { n, label: p.label, source: p.sourceUrl ? host(p.sourceUrl) : "from your CV" };
  });
  return { subject, paragraphs, notes, to: person.name, company: company.name, from: user.name };
}

/** Top of the sample student's ranked list, for the landing's product mock. */
export function sampleRanking(n = 5) {
  return rankFounders(SAMPLE_PROFILES.riya, people, companies, facts, contacts, new Set(), new Date(facts[0].checkedAt))
    .slice(0, n)
    .map((r) => ({ id: r.person.id, name: r.person.name, role: r.person.role.replace(/^Co-founder & /, ""), company: r.company.name, connection: r.common.signals[0]?.label ?? null, fit: r.fit.score }));
}

/** Company names for the landing marquee, in alphabetical order. */
export const companyNames = () => [...new Set(companies.map((c) => c.name))].sort((a, b) => a.localeCompare(b));

export function landingStats() {
  const s = sample.summary;
  const confirmed = contacts.filter((c) => c.status === "source-confirmed" || c.status === "smtp-verified").length;
  return {
    founders: people.length,
    companies: companies.length,
    facts: facts.length,
    sources: new Set(facts.map((f) => host(f.sourceUrl))).size,
    domains: s.domains,
    google: (s.providers as Record<string, number>)["google-workspace"] ?? 0,
    microsoft: (s.providers as Record<string, number>)["microsoft-365"] ?? 0,
    published: s.domainsWithPublishedAddress,
    confirmed,
    guesses: contacts.filter(c => c.status === "pattern-guess").length,
    secondsPerDomain: s.avgSecondsPerDomain,
  };
}
export type LandingStats = ReturnType<typeof landingStats>;
