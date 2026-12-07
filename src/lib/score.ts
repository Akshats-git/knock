import type { Company, ContactStatus, Fact, Person, UserProfile } from "./types";
import { matchProjectToProduct, type ProjectProductMatch } from "./project-match";
import { canonCity, canonCollege, canonCommunity, canonCompany, canonTag, companyFamily, stateOf } from "./normalize";
import { skillLabel, tagLabel, toSkillTag } from "./taxonomy";

export type SignalKind = "college" | "employer" | "community" | "hometown" | "city";

export interface Signal {
  kind: SignalKind;
  label: string; // chip text, e.g. "IIT Madras"
  detail: string; // one sentence explanation
  points: number;
  factIds: string[]; // founder facts that prove it (empty only for "city", which uses company data)
}

export const SIGNAL_POINTS: Record<SignalKind, number> = { college: 40, employer: 35, community: 30, hometown: 20, city: 10 };
const EXTRA_SIGNAL_BONUS = 5;

/** Score 1: common ground, 0-100. Highest signal wins, +5 per extra signal. Only sourced facts count. */
export function commonGround(user: UserProfile, person: Person, company: Company, facts: Fact[]) {
  const mine = facts.filter((f) => f.entity === `person:${person.id}`);
  const signals: Signal[] = [];
  const first = person.name.split(" ")[0];

  const userColleges = new Set(user.colleges.map(canonCollege));
  for (const f of mine.filter((x) => x.type === "college")) {
    const c = canonCollege(f.value);
    if (userColleges.has(c) && !signals.some((s) => s.kind === "college" && s.label === c))
      signals.push({ kind: "college", label: c, detail: `You and ${first} both studied at ${c}.`, points: SIGNAL_POINTS.college, factIds: [f.id] });
  }

  const userEmployers = new Set(user.pastCompanies.flatMap(companyFamily));
  for (const f of mine.filter((x) => x.type === "past_employer")) {
    const fam = companyFamily(f.value);
    const hit = fam.find((c) => userEmployers.has(c));
    if (hit && !signals.some((s) => s.kind === "employer" && s.label === `Ex-${hit}`))
      signals.push({ kind: "employer", label: `Ex-${hit}`, detail: `You have both worked at ${hit}.`, points: SIGNAL_POINTS.employer, factIds: [f.id] });
  }

  for (const f of mine.filter((x) => x.type === "community")) {
    const hit = user.communities.find(c => canonCommunity(c) === canonCommunity(f.value));
    if (hit && !signals.some(s => s.kind === "community")) {
      const label = canonTag(hit) === canonTag(f.value) ? f.value : "Physics Olympiad";
      signals.push({ kind: "community", label, detail: `You share a community: ${label}.`, points: SIGNAL_POINTS.community, factIds: [f.id] });
    }
  }

  const userState = user.hometown ? stateOf(user.hometown) : null;
  for (const f of mine.filter((x) => x.type === "hometown")) {
    const sameCity = user.hometown && canonCity(user.hometown) === canonCity(f.value);
    const theirState = stateOf(f.value);
    if (sameCity || (userState && theirState && userState === theirState)) {
      const label = sameCity ? canonCity(f.value) : theirState!;
      signals.push({ kind: "hometown", label: `From ${label}`, detail: `You and ${first} are both from ${label}.`, points: SIGNAL_POINTS.hometown, factIds: [f.id] });
      break;
    }
  }

  if (user.currentCity && company.city.split("/").some((c) => canonCity(c.trim()) === canonCity(user.currentCity)))
    signals.push({ kind: "city", label: canonCity(user.currentCity), detail: `${company.name} is in your city.`, points: SIGNAL_POINTS.city, factIds: [] });

  signals.sort((a, b) => b.points - a.points);
  const score = signals.length ? Math.min(100, signals[0].points + EXTRA_SIGNAL_BONUS * (signals.length - 1)) : 0;
  return { score, signals };
}

export interface FitPart { label: string; got: number; max: number; why: string }

const DAY_MS = 86_400_000;

export function isRecentJobCheck(checkedAt: string, now = new Date()) {
  const days = Math.floor(now.getTime() / DAY_MS) - Date.parse(checkedAt) / DAY_MS;
  return days >= 0 && days <= 30;
}

export function monthsSince(yyyyMm: string, now = new Date()): number | null {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(yyyyMm)) return null;
  const [y, m] = yyyyMm.split("-").map(Number);
  return (now.getUTCFullYear() - y) * 12 + now.getUTCMonth() + 1 - m;
}

/** Score 2: company fit, 0-100. */
export function companyFit(user: UserProfile, company: Company, now = new Date(), hiring?: Fact) {
  const parts: FitPart[] = [];
  const interests = new Set(user.interests.map(canonTag));
  const domainHits = company.sectorTags.filter((t) => interests.has(canonTag(t)));
  parts.push({ label: "Domain", got: Math.round(40 * Math.min(1, domainHits.length / 2)), max: 40,
    why: domainHits.length ? `Works on ${domainHits.map(tagLabel).join(", ")}, which you want to build.` : "None of its domains are on your list." });

  const skills = new Set(user.skills.map(skill => toSkillTag(skill) ?? skill.trim().toLowerCase()));
  const stackHits = company.stackTags.filter((t) => skills.has(toSkillTag(t) ?? t.toLowerCase()));
  parts.push({ label: "Stack", got: Math.round(25 * Math.min(1, stackHits.length / 3)), max: 25,
    why: stackHits.length ? `You already use ${stackHits.map(skillLabel).join(", ")}.` : company.stackTags.length ? "Its recorded stack does not overlap your skills." : "Stack details are unconfirmed." });

  const stageOk = user.preferences.stages.length === 0 || user.preferences.stages.includes(company.stage);
  parts.push({ label: "Stage", got: stageOk ? 15 : 0, max: 15, why: stageOk ? `${company.stage} matches your preference.` : `${company.stage} is outside your preferred stages.` });

  const cityOk = user.preferences.cities.some(c => company.city.split(" / ").some(place => canonCity(place) === canonCity(c)));
  const locOk = cityOk || (company.remote && user.preferences.remoteOk);
  parts.push({ label: "Location", got: locOk ? 10 : 0, max: 10, why: cityOk ? `In ${company.city}.` : locOk ? "Remote-friendly." : `In ${company.city}, not on your list.` });

  const months = company.lastFunding && monthsSince(company.lastFunding.date, now);
  const fresh = months !== null && months >= 0 && months <= 6;
  parts.push({ label: "Why now", got: hiring || fresh ? 10 : 0, max: 10,
    why: hiring ? `${hiring.value} (checked ${hiring.checkedAt}).` : fresh ? `Raised ${company.lastFunding!.round} ${months === 0 ? "this month" : `${months} month${months === 1 ? "" : "s"} ago`}.` : "No recent job listing or funding signal." });

  return { score: parts.reduce((s, p) => s + p.got, 0), parts };
}

export const REACH: Record<ContactStatus["status"], number> = {
  "source-confirmed": 1,
  "smtp-verified": 1,
  "catch-all": 0.5,
  inconclusive: 0.4,
  "pattern-guess": 0.4,
  "not-found": 0.2,
};

export interface Ranked {
  person: Person;
  company: Company;
  contact: ContactStatus | null;
  hiring?: Fact;
  common: ReturnType<typeof commonGround>;
  fit: ReturnType<typeof companyFit>;
  projectMatch: ProjectProductMatch | null;
  reach: number;
  total: number;
}

export function hasSharedGround(row: Ranked) {
  return row.common.signals.some(signal => signal.kind !== "city");
}

export const PROJECT_FIT_BONUS = 25;

export function discoveryFit(row: Ranked) {
  return Math.min(100, row.fit.score + (row.projectMatch ? PROJECT_FIT_BONUS : 0));
}

function sharedScore(row: Ranked) {
  const signals = row.common.signals.filter(signal => signal.kind !== "city");
  return signals.length ? signals[0].points + EXTRA_SIGNAL_BONUS * (signals.length - 1) : 0;
}

/** Prefer product and company fit. Shared background selects an opener and breaks ties. */
export function rankForDiscovery(rows: Ranked[]) {
  return [...rows].sort((a, b) =>
    discoveryFit(b) - discoveryFit(a) || Number(Boolean(b.projectMatch)) - Number(Boolean(a.projectMatch))
    || sharedScore(b) - sharedScore(a) || b.fit.score - a.fit.score || a.company.id.localeCompare(b.company.id)
    || b.reach - a.reach || a.person.id.localeCompare(b.person.id),
  );
}

/** Preserve rank order within and across companies. */
export function groupFounders(rows: Ranked[]) {
  const groups = new Map<string, Ranked[]>();
  for (const row of rows) {
    const group = groups.get(row.company.id);
    if (group) group.push(row);
    else groups.set(row.company.id, [row]);
  }
  return [...groups.values()];
}

/** Final rank = 0.5 x common ground + 0.4 x fit + 0.1 x reachability. */
export function rankFounders(user: UserProfile, people: Person[], companies: Company[], facts: Fact[], contacts: ContactStatus[], dismissed: Set<string> = new Set(), now = new Date()): Ranked[] {
  const byId = new Map(companies.map((c) => [c.id, c]));
  const hiringByEntity = new Map(facts.filter(f => f.type === "hiring" && f.jobListing && isRecentJobCheck(f.checkedAt, now))
    .map(f => [f.entity, f]));
  const productFacts = facts.filter(f => f.type === "product" && f.productTerms?.length);
  const projectByCompany = new Map(companies.map(company => [
    company.id, matchProjectToProduct(user.projects, productFacts.filter(f => f.entity === `company:${company.id}`)),
  ]));
  return people
    .filter((p) => !dismissed.has(p.id) && !dismissed.has(`company:${p.companyId}`))
    .map((person) => {
      const company = byId.get(person.companyId)!;
      const contact = contacts.find((c) => c.personId === person.id) ?? null;
      const hiring = hiringByEntity.get(`company:${company.id}`);
      const common = commonGround(user, person, company, facts);
      const fit = companyFit(user, company, now, hiring);
      const reach = REACH[contact?.status ?? "not-found"];
      const total = Math.round(0.5 * common.score + 0.4 * fit.score + 10 * reach);
      return { person, company, contact, hiring, common, fit, projectMatch: projectByCompany.get(company.id) ?? null, reach, total };
    })
    .sort((a, b) => b.total - a.total || b.common.score - a.common.score || a.person.name.localeCompare(b.person.name));
}

export { canonCompany };
