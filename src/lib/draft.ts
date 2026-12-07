/**
 * Grounded drafting: the facts pack, a deterministic template writer, and the
 * checks that run on every draft (LLM, template or hand-edited).
 */
import type { Company, Fact, Person, UserProfile } from "./types";
import { canonCity, canonCollege, canonCommunity, canonTag, canonCompany, companyFamily, stateOf } from "./normalize";
import type { Signal } from "./score";
import type { AskMode } from "./store";
import { matchProjectToProduct } from "./project-match";
import { DOMAIN_TAGS, SKILL_TAGS, interestHasEvidence, skillLabel, tagLabel } from "./taxonomy";

/** Numbers that come from the ask itself, not from a claim. */
const ASK_NUMBERS = new Set(["15"]);

export interface PackFact {
  id: string; // founder/company fact id (f12) or user fact id (u:college:0)
  who: "you" | "founder" | "company";
  label: string; // short label for the facts column
  text: string; // full statement given to the writer
  keys: string[]; // terms that, if present in a sentence, cite this fact
  sourceUrl?: string;
  checkedAt?: string;
  jobListing?: true;
  productTerms?: string[];
  kind?: Fact["type"];
  owner?: string;
}

export const ASK_LABEL: Record<AskMode, string> = { internship: "Internship", chat: "15-minute chat", contribution: "Contribution offer" };

/** Everything the writer may use. Nothing else may appear as a claim. */
export function buildPack(user: UserProfile, person: Person, company: Company, facts: Fact[]): PackFact[] {
  const pack: PackFact[] = [];
  user.colleges.forEach((c, i) => pack.push({ id: `u:college:${i}`, who: "you", label: c, text: `You study or studied at ${c}.`, keys: [c] }));
  user.pastCompanies.forEach((c, i) => pack.push({ id: `u:employer:${i}`, who: "you", label: `Worked at ${c}`, text: `You worked or interned at ${c}.`, keys: [c] }));
  user.communities.forEach((c, i) => pack.push({ id: `u:community:${i}`, who: "you", label: c, text: `You are part of ${c}.`, keys: [c] }));
  if (user.hometown) pack.push({ id: "u:hometown", who: "you", label: `From ${user.hometown}`, text: `You are from ${user.hometown}.`, keys: [user.hometown] });
  user.projects.forEach((p, i) => p.name &&
    pack.push({ id: `u:project:${i}`, who: "you", label: p.name, text: `You built ${p.name}: ${p.summary}.`, keys: [p.name, ...numbersIn(p.summary)] }),
  );
  if (user.headline) pack.push({ id: "u:headline", who: "you", label: "Your one-liner", text: user.headline, keys: headlineKeys(user) });
  if (user.skills.length) pack.push({ id: "u:skills", who: "you", label: "Your skills", text: `Your skills: ${user.skills.map(skillLabel).join(", ")}.`, keys: user.skills.map(skillLabel) });

  for (const f of facts.filter((x) => x.entity === `person:${person.id}` && x.type !== "role"))
    pack.push({ id: f.id, who: "founder", label: f.value, text: `${person.name}: ${f.value}.`, kind: f.type, owner: person.name, keys: factKeys(f), sourceUrl: f.sourceUrl });
  for (const f of facts.filter((x) => x.entity === `company:${company.id}`))
    pack.push({ id: f.id, who: "company", kind: f.type, owner: company.name, label: f.value, text: `${company.name}: ${f.value}.`, keys: factKeys(f), sourceUrl: f.sourceUrl, checkedAt: f.checkedAt, jobListing: f.jobListing, productTerms: f.productTerms });
  return pack;
}

/** "Final-year CS student at IIT Madras who builds X": the full line, and the line without "at <college>", as aRole() writes it. */
function headlineKeys(user: UserProfile): string[] {
  const h = user.headline.replace(/\.$/, "").trim();
  const keys = [h];
  for (const c of new Set(user.colleges.flatMap(college => [college, canonCollege(college)]))) {
    const short = h.replace(new RegExp(`\\s+(at|from)\\s+${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"), "");
    if (short !== h) keys.push(short);
  }
  return keys.filter((k) => k.split(/\s+/).length >= 3);
}

/** Capitalised words too common to prove anything: "I love India" must not count as citing a hiring fact. */
const GENERIC_KEYS = new Set(["India", "Indian", "US", "USA", "AI", "Series", "Series A", "Series B", "Seed", "Pre", "Remote", "GitHub", "YC",
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]);

function factKeys(f: Fact): string[] {
  if (["college", "past_employer", "hometown", "community"].includes(f.type)) return [f.value];
  // funding/product/notable: money amounts, numbers and capitalised names
  const caps = (f.value.match(/\b[A-Z][A-Za-z0-9]+(?:\s[A-Z][A-Za-z0-9]+)*/g) ?? [])
    .filter((w) => !["Raised", "Hiring", "Built", "Grew", "Was", "Wrote", "Open", "Founded", "Bootstrapped", "Scaled", "Became", "Started", "Created"].includes(w.split(" ")[0]))
    .filter((w) => !GENERIC_KEYS.has(w));
  // A sentence that repeats the fact's own wording cites it, whatever its capitals.
  return [f.value, ...numbersIn(f.value), ...caps];
}

export function numbersIn(s: string): string[] {
  return s.match(/[$₹]?\d[\d,.]*\s?(?:M|K|k|million|crore|%|ms)?/g)?.map((x) => x.trim().replace(/[.,]$/, "")) ?? [];
}

const lc = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** "Final-year CS student at IIT Madras who builds X" -> "a final-year CS student who builds X" (drops the college if the hook names it). */
export function aRole(headline: string, dropCollege?: string) {
  let h = (headline || "an engineering student").replace(/\.$/, "").trim();
  if (dropCollege) h = h.replace(new RegExp(`\\s+(at|from)\\s+${dropCollege.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"), "");
  h = lc(h);
  return /^(a|an|the)\s/.test(h) ? h : `${/^[aeiou]/.test(h) ? "an" : "a"} ${h}`;
}

/** User order breaks ties when two projects have the same sector and stack overlap. */
export function relevantProject(user: UserProfile, company: Company, pack?: PackFact[]) {
  return draftEvidence(user, company, pack).project;
}

function projectByTags(user: UserProfile, company: Company, pack?: PackFact[]) {
  let best: UserProfile["projects"][number] | undefined;
  let bestScore = -1;
  for (const [index, project] of user.projects.entries()) {
    if (!project.name || !project.summary || (pack && !pack.some(f => f.id === `u:project:${index}`))) continue;
    const text = `${project.name} ${project.summary}`;
    const sectors = company.sectorTags.filter(tag => interestHasEvidence(tag, text)).length;
    const stack = company.stackTags.filter(tag => hasKey(text, tag) || hasKey(text, skillLabel(tag))).length;
    const score = 2 * sectors + stack;
    if (score > bestScore) { best = project; bestScore = score; }
  }
  return best;
}

function preferredCompanyFact(pack: PackFact[], project?: UserProfile["projects"][number]) {
  const terms = new Set((project && `${project.name} ${project.summary}`.toLowerCase().match(/[a-z0-9]{4,}/g)) || []);
  for (const word of ["about", "build", "built", "from", "into", "that", "their", "through", "using", "with"]) terms.delete(word);
  const overlap = (fact: PackFact) => [...terms].filter(term => hasKey(fact.label, term)).length;
  return pack.filter(fact => fact.who === "company" && fact.kind === "product")
    .sort((a, b) => overlap(b) - overlap(a) || (b.checkedAt ?? "").localeCompare(a.checkedAt ?? ""))[0];
}

export function draftEvidence(user: UserProfile, company: Company, pack?: PackFact[]) {
  const products = pack?.filter(fact => fact.owner === company.name && fact.kind === "product") ?? [];
  const selectedProjects = pack && new Set(user.projects.flatMap((_, index) =>
    pack.some(fact => fact.id === `u:project:${index}`) ? [index] : [],
  ));
  const match = matchProjectToProduct(user.projects, products, selectedProjects);
  const project = match ? user.projects[match.projectIndex] : projectByTags(user, company, pack);
  const product = match ? products.find(fact => fact.id === match.factId) : preferredCompanyFact(products, project);
  return { project, product, detail: match?.detail ?? project?.summary.trim().split(/\r?\n/)[0] };
}

/** Deterministic writer. Used when no LLM is configured or it fails. */
export function templateDraft(opts: { user: UserProfile; person: Person; company: Company; hook: Signal | null; ask: AskMode; pack: PackFact[]; kind: "first" | "followup1" | "followup2" }) {
  const { user, person, company, hook, ask, pack, kind } = opts;
  const first = person.name.split(" ")[0];
  const me = user.name;
  const project = relevantProject(user, company, pack);
  const sector = sectorOf(company);

  if (kind !== "first") {
    const body =
      kind === "followup1"
        ? `Hi ${first},\n\nFollowing up on my note from last week in case it got buried. ${project ? `I built ${project.name}. I would be glad to show you a short demo.` : "I would still value a few minutes of your time."} ${askLine(ask, company, sector)}\n\nThanks,\n${me}`
        : `Hi ${first},\n\nOne last note from me, and then I will stop filling your inbox. ${lastAsk(ask, company)} Either way, thank you for reading.\n\nBest,\n${me}`;
    return { subject: `Re: ${templateSubject(hook, user, company, pack)}`, body };
  }

  const slots = templateSlots({ user, company, hook, ask, pack });
  return { subject: templateSubject(hook, user, company, pack), body: frameLetter(first, letterText(slots, hook), user.name) };
}

/** The server owns the greeting and sign-off, so the model can never address the wrong person. */
export function frameLetter(founderFirst: string, inner: string, studentName: string, signoff = "Thanks") {
  return `Hi ${founderFirst},\n\n${inner.trim()}\n\n${signoff},\n${studentName}`;
}

/**
 * Why a model-written slot sentence is unusable, or null if it passes.
 * A failing slot is replaced by the template's sentence for that slot.
 */
const MIN_WORDS: Record<SlotName, number> = { hook: 5, company: 8, built: 12, extra: 8, ask: 8 };

export function slotProblem(name: SlotName, text: string, ctx: { pack: PackFact[]; names: string[]; company: string; hookTerm: string | null; founder: string }): string | null {
  const t = text.trim();
  if (!t) return "left empty";
  const words = t.split(/\s+/).length;
  if (words > 45) return "too long";
  if (words < MIN_WORDS[name]) return "too short";
  // The email is from the student ("I") to the founder ("you").
  const founderNames = [ctx.founder, ctx.founder.split(" ")[0]];
  if (founderNames.some((n) => new RegExp(`\\b${n}\\b`, "i").test(t))) return "names the founder in third person";
  if (name !== "ask" && name !== "extra" && !/\b(I|I'm|I've|I'd|my|me)\b/.test(t)) return "not in the student's voice";
  if (/^(you|your)\b/i.test(t) && name !== "ask") return "not in the student's voice";
  if (/^(hi|hello|dear|hey)\b|\b(thanks|regards)\b,?\s*$/i.test(t)) return "greeting or sign-off inside a sentence";
  const lower = t.toLowerCase();
  if (CLICHES.some((c) => lower.includes(c)) || /\b(excited|exciting|passion|passionate|thrilled|innovative|fascinat\w*|intersection of|aligns? (well )?with|significant|milestone|game[- ]chang\w*|impressive|amazing|incredible|inspiring)\b/i.test(t)) return "cliché";
  const qs = (t.match(/\?/g) ?? []).length;
  if (name === "ask") {
    if (qs !== 1 || !t.endsWith("?")) return "ask must be one question";
    if (words < 8) return "ask too vague";
    if (/\b(and|or) (what|how|why|where|when|do|would|could)\b/i.test(t)) return "two questions in one";
  } else if (qs > 0) return "question outside the ask";
  if (name === "hook" && ctx.hookTerm && !lower.includes(ctx.hookTerm.toLowerCase())) return "hook missing";
  // "Like you, I studied at X and worked at Y" would claim Y is shared too. The hook may name only the shared item.
  if (name === "hook") {
    const projectKeys = ctx.pack.filter((p) => p.id.startsWith("u:project")).flatMap((p) => p.keys);
    if (/\b(we|us|our|together|both|collaborat\w*|alongside|same team)\b/i.test(t)) return "invents a shared experience";
    if (projectKeys.some((k) => hasKey(lower, k)) || /\d/.test(t)) return "repeats the project line";
  }
  if (name === "hook" && ctx.hookTerm) {
    const background = ctx.pack.filter((p) => p.who === "you" && /^u:(college|employer|community|hometown)/.test(p.id)).flatMap((p) => p.keys);
    const extra = background.find((k) => hasKey(lower, k) && (!ctx.hookTerm || k.toLowerCase() !== ctx.hookTerm.toLowerCase()));
    if (extra) return `implies ${extra} is shared too`;
  }
  if (name === "company" && !lower.includes(ctx.company.toLowerCase())) return "company not named";
  if (name === "extra") {
    const mine = new Set((ctx.pack.find((p) => p.id === "u:skills")?.keys ?? []).map((k) => k.toLowerCase()));
    const other = SKILL_TAGS.map(skillLabel).find((l) => !mine.has(l.toLowerCase()) && new RegExp(`(^|[^A-Za-z])${l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z+#]|$)`, /^[a-z]/.test(l) ? "i" : "").test(t));
    if (other) return `names ${other}, which is not one of your skills`;
    const companyWords = new Set(ctx.company.toLowerCase().split(/\s+/));
    const caps = (t.match(/(?<!^)\b[A-Z][A-Za-z0-9.+#]*/g) ?? []).filter((w) => !["I", "I'm", "My"].includes(w) && !companyWords.has(w.toLowerCase()) && !mine.has(w.replace(/[.,]$/, "").toLowerCase()));
    if (caps.length) return `names ${caps[0]}, which is not one of your skills`;
  }
  if (name === "built") {
    const projects = ctx.pack.filter((p) => p.id.startsWith("u:project")).map((p) => p.text.toLowerCase()).join(" ");
    const skills = ctx.pack.find((p) => p.id === "u:skills")?.keys ?? [];
    const added = skills.find((k) => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(t) && !projects.includes(k.toLowerCase()));
    if (added) return `says the project used ${added}, which its fact does not state`;
  }
  for (const s of checkBody(t, ctx.pack, ctx.names)) {
    if (s.badNumbers.length) return `unsupported number ${s.badNumbers[0]}`;
    if (s.needsCitation && s.factIds.length === 0) return "no source";
  }
  return null;
}

/** Small models re-case names ("LedgerLine"); restore the spelling from the facts. */
export function fixNameCase(text: string, pack: PackFact[]): string {
  // Only name-like keys ("LedgerLine", "IIT Madras"), never whole fact sentences.
  const keys = [...new Set(pack.flatMap((p) => p.keys).filter((k) => k && k.length > 3 && k.split(/\s+/).length <= 4 && /[A-Z]/.test(k.slice(1))))];
  return keys.reduce((t, k) => t.replace(new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), k), text);
}

export const SLOT_ORDER = ["hook", "company", "built", "extra", "ask"] as const;
export type SlotName = (typeof SLOT_ORDER)[number];
export type Slots = Record<SlotName, string>;

const sectorOf = (company: Company) =>
  tagLabel(company.sectorTags[0] ?? "software").split(" ").map((w) => (/^[A-Z][a-z]+$/.test(w) ? w.toLowerCase() : w)).join(" ");

/** The template's sentence for each slot. Also the fallback for any model sentence that fails its check. */
export function templateSlots(opts: { user: UserProfile; company: Company; hook: Signal | null; ask: AskMode; pack: PackFact[] }): Slots {
  const { user, company, hook, ask, pack } = opts;
  const sector = sectorOf(company);
  let hookLine: string;
  if (hook?.kind === "college") hookLine = `Like you, I studied at ${hook.label}; I'm ${aRole(user.headline, hook.label)}.`;
  else if (hook?.kind === "employer") hookLine = `Like you, I have worked at ${hook.label.replace(/^Ex-/, "")}; I'm ${aRole(user.headline)}.`;
  else if (hook?.kind === "community") hookLine = `Like you, I am part of ${hook.label}.`;
  else if (hook?.kind === "hometown") hookLine = `I'm ${aRole(user.headline)}. Like you, I'm ${hook.label.replace(/^From/, "from")}.`;
  else hookLine = user.headline ? `I'm ${aRole(user.headline)}.` : "";

  const { project, product: companyFact, detail } = draftEvidence(user, company, pack);
  const companyLine = companyFact ? `I read that ${company.name} ${lc(companyFact.label)}.` : "I would like to learn more about your work.";
  const details = project?.summary.trim().split(/\r?\n/) ?? [];
  const built = project && detail
    ? `Recently I built ${project.name}${details.length > 1 ? ":" : ","} ${detail.trim().replace(/\.$/, "")}.`
    : "";
  const top = pack.find(f => f.id === "u:skills")?.keys.slice(0, 3) ?? [];
  const extra = top.length ? `Most of my work is in ${top.length > 1 ? top.slice(0, -1).join(", ") + " and " + top.at(-1) : top[0]}.` : "";
  return { hook: hookLine, company: companyLine, built, extra, ask: askLine(ask, company, sector) };
}

export function letterText(slots: Slots, hook: Signal | null) {
  const order: readonly SlotName[] = hook || !slots.built ? SLOT_ORDER : ["built", "company", "hook", "extra", "ask"];
  return order.map(name => slots[name]).filter(Boolean).join(" ");
}

function lastAsk(ask: AskMode, company: Pick<Company, "name">) {
  if (ask === "internship") return `If an internship is not possible right now, would it help if I built something small for ${company.name} and sent it over?`;
  if (ask === "chat") return `If now is a busy time, would it help if I sent a short written question about ${company.name} instead?`;
  return `My offer still stands: would a small prototype for ${company.name} be useful to you?`;
}

function askLine(ask: AskMode, company: Pick<Company, "name">, sector: string) {
  if (ask === "internship") return `Would you be open to a 15-minute call about an engineering internship at ${company.name}?`;
  if (ask === "chat") return `Could I have 15 minutes of your time to hear how you think about ${sector}?`;
  return `I would like to build a small prototype for ${company.name} and send it over; would that be useful?`;
}

export function templateSubject(hook: Signal | null, user: UserProfile, company: Company, pack?: PackFact[]) {
  const p = relevantProject(user, company, pack);
  const options = [
    hook?.kind === "college" ? `${hook.label} student, keen on ${company.name}` : "",
    hook?.kind === "employer" ? `${hook.label}, keen on ${company.name}` : "",
    hook ? `${hook.label.replace(/^From /, "")}, keen on ${company.name}` : "",
    p ? `Built ${p.name}; keen on ${company.name}` : "",
    `A student keen on ${company.name}`,
    `Keen on ${company.name}`,
  ];
  return options.find((o) => o && o.split(/\s+/).length < 7) ?? `Keen on ${company.name}`;
}

// ---------------- Checks ----------------

export interface CheckedSentence {
  text: string;
  factIds: string[];
  needsCitation: boolean;
  badNumbers: string[];
}

/** Split a body into sentences, keeping greeting and sign-off lines as their own units. */
export function splitSentences(body: string): string[] {
  return body
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+(?=[A-Z"'(])/))
    .map((s) => s.trim())
    .filter(Boolean);
}

/** "I can also build something small for X": an offer, not a claim about anyone, so it needs no source. */
function isOffer(text: string, companies: string[]) {
  const line = wording(text);
  const recipient = companies.find(name => line.includes(`for ${wording(name)}`));
  const normal = recipient ? line.replace(`for ${wording(recipient)}`, "for your team") : line;
  return /^(?:i can|i could|i'd be glad to|i would be glad to|happy to) (?:also )?(?:build|make|put together) (?:you )?(?:something small|a (?:small |quick )?(?:prototype|demo|tool))(?: for (?:you|your team))?(?: next week| if that would help)?$/.test(normal);
}

/** Whole-word, case-insensitive: a skill like "Go" must not match "Google" or "ago". */
export function hasKey(text: string, key: string) {
  if (!key) return false;
  const k = key.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9])${k}(?![a-z0-9])`, "i").test(text);
}

const GREETING = /^(hi|hello|dear|hey)\b[^.!?]*,?$/i;
const SIGNOFF = /^(thanks|thank you|best|regards|cheers|warmly|sincerely)[,.!]?$/i;
const wording = (text: string) => text.toLowerCase().replace(/[’‘]/g, "'").replace(/[.!?,]+$/, "").replace(/\s+/g, " ").trim();

function backgroundRelation(text: string) {
  const rules = [
    ["college", /^(?:i|you) (?:studied at|study at|went to|graduated from) (.+)$/],
    ["past_employer", /^(?:i|you) (?:have |had )?(?:worked|interned) at (.+)$/],
    ["community", /^(?:i am|i'm|you are|you're) (?:part of|a member of) (.+)$/],
    ["hometown", /^(?:i am|i'm|you are|you're) from (.+)$/],
  ] as const;
  for (const [kind, re] of rules) {
    const value = text.match(re)?.[1];
    if (value) return { kind, value };
  }
  return null;
}

/** Match a stated relationship at the specificity supported by its source. */
export function matchesBackground(kind: "college" | "past_employer" | "community" | "hometown", source: string, claim: string) {
  if (wording(source) === wording(claim)) return true;
  if (kind === "college") return canonCollege(source) === canonCollege(claim);
  if (kind === "past_employer") return companyFamily(source).some(c => wording(c) === wording(canonCompany(claim)));
  if (kind === "community") return canonCommunity(source) === canonTag(claim);
  return canonCity(source) === canonCity(claim) || wording(stateOf(source) ?? "") === wording(claim);
}

/** Return evidence only when it supports the speaker, relationship and complete clause. */
function supportedClause(raw: string, pack: PackFact[]): string[] {
  const text = wording(raw);
  const shared = text.startsWith("like you, ");
  const clause = text.replace(/^like you, /, "");
  const rel = backgroundRelation(clause);
  if (rel) {
    const studentKind = rel.kind === "past_employer" ? "employer" : rel.kind;
    const matches = pack.filter(f => {
      const student = f.id.startsWith(`u:${studentKind}:`) || f.id === `u:${studentKind}`;
      if (!student && !(f.who === "founder" && f.kind === rel.kind)) return false;
      const value = student ? f.keys[0] : f.label;
      return matchesBackground(rel.kind, value, rel.value);
    });
    const mine = matches.filter(f => f.who === "you");
    const theirs = matches.filter(f => f.who === "founder");
    if (shared) return mine.length && theirs.length ? [...mine, ...theirs].map(f => f.id) : [];
    return (/^you/.test(clause) ? theirs : mine).map(f => f.id);
  }
  if (shared) return [];
  for (const fact of pack) {
    if (fact.id === "u:headline" && fact.keys.some(k => text === wording(`I'm ${aRole(k)}`) || text === wording(`I am ${aRole(k)}`))) return [fact.id];
    if (fact.id.startsWith("u:project:")) {
      const detail = fact.text.slice(`You built ${fact.label}: `.length);
      const built = text.replace(/^(?:recently )?i (?:built|made|developed) /, "");
      const details = detail.split(/\r?\n/);
      if (built !== text && (built === wording(fact.label) || details.some(line => (
        built === wording(`${fact.label}, ${line}`) || built === wording(`${fact.label}: ${line}`)
      )))) return [fact.id];
    }
    if (fact.id === "u:skills") {
      const list = text.match(/^(?:most of my work is in|my work is mostly in|i work (?:mostly )?(?:in|with)|i use) (.+)$/)?.[1];
      if (list) {
        const skills = list.replace(/, where i go deep$/, "").replace(/,? and /g, ", ").split(/,\s*/);
        if (skills.every(skill => fact.keys.some(k => wording(k) === skill))) return [fact.id];
      }
    }
    if (fact.who === "company" || fact.who === "founder") {
      const prefix = fact.who === "company" ? fact.owner : "you";
      const claim = text.replace(/^i (?:read that|saw that|noticed(?: that)?|liked learning that) /, "");
      if ([`${prefix} ${fact.label}`, `${prefix} is ${fact.label}`, `${prefix} was ${fact.label}`].some(s => wording(s) === claim)) return [fact.id];
    }
  }
  return [];
}

function needsEvidence(text: string, names: string[], companyNames: string[]) {
  const line = wording(text);
  if (names.some(n => line === wording(n) || ["hi", "hello", "dear", "hey"].some(g => line === g + " " + wording(n)))) return false;
  if (/^(thanks|thank you|best|regards|cheers|warmly|sincerely)$/.test(line) || isOffer(text, companyNames)) return false;
  if (/^(following up on my note from last week(?: in case it got buried)?|one last note from me, and then i will stop filling your inbox|either way, thank you for reading|i would (?:still value a few minutes of your time|be glad to show you a short demo|like to learn more about your work))$/.test(line)) return false;
  if (line === "would that be useful" || line === "could we talk" || line === "would you be open to a short call") return false;
  for (const name of companyNames) {
    const company = { name };
    for (const ask of ["internship", "contribution", "chat"] as const) {
      if (line === wording(lastAsk(ask, company)) || line === wording(askLine(ask, company, "software"))) return false;
    }
  }
  return !DOMAIN_TAGS.some(tag => line === wording(askLine("chat", { name: "" }, tagLabel(tag))));

}

export function checkBody(body: string, pack: PackFact[], names: string[], selected?: Set<string>): CheckedSentence[] {
  const usable = selected ? pack.filter(p => selected.has(p.id)) : pack;
  const companies = [...new Set(pack.flatMap(f => f.who === "company" && f.owner ? [f.owner] : []))];
  return splitSentences(body).map(text => {
    const clauses = needsEvidence(text, names, companies) ? text.split(/;\s*/) : [];
    const evidence = clauses.filter(c => needsEvidence(c, names, companies)).map(c => supportedClause(c, usable));
    const factIds = evidence.some(ids => !ids.length) ? [] : [...new Set(evidence.flat())];
    const numberFacts = factIds.length ? usable.filter(p => factIds.includes(p.id)) : usable;
    const numbers = new Set(numberFacts.flatMap(p => numbersIn(p.text)));
    const badNumbers = numbersIn(text).filter(n => !(text.endsWith("?") && ASK_NUMBERS.has(n)) && !numbers.has(n));
    return { text, factIds, needsCitation: evidence.length > 0, badNumbers };
  });
}

export const CLICHES = [
  "i hope this email finds you well", "i hope you are doing well", "i hope you're doing well", "i am passionate", "i'm passionate",
  "esteemed", "to whom it may concern", "i am writing to", "kindly", "do the needful", "revert back", "greetings of the day",
  "i came across your profile", "synergy", "leverage", "i would love to pick your brain", "quick question", "humbly",
];
const SPAM = ["free", "guarantee", "urgent", "act now", "100%", "click here", "limited time", "!!!"];

export interface CoachCheck { id: string; label: string; pass: boolean; fix: string; weight: number }

/** Lavender-style live score, deterministic and free. */
export function coach(subject: string, body: string, sentences: CheckedSentence[], hookTerms: string[], kind: "first" | "followup1" | "followup2" = "first"): { score: number; checks: CoachCheck[]; words: number } {
  const followup = kind !== "first";
  const [minW, maxW] = followup ? [20, 90] : [70, 130];
  const core = body.replace(/^(hi|hello|dear|hey)\b[^\n]*\n/i, "").replace(/\n\s*(thanks|thank you|best|regards|cheers)[\s\S]*$/i, "");
  const words = core.split(/\s+/).filter(Boolean).length;
  const lower = body.toLowerCase();
  const questions = (body.match(/\?/g) ?? []).length;
  const opening = splitSentences(core).slice(0, 2).join(" ").toLowerCase();
  // A follow-up replies in the same thread, so its subject is "Re: <first subject>".
  const subjWords = subject.trim().replace(/^re:\s*/i, "").split(/\s+/).filter(Boolean).length;
  const cliches = CLICHES.filter((c) => lower.includes(c));
  const spam = SPAM.filter((s) => (s.length > 4 ? lower.includes(s) : new RegExp(`\\b${s.replace(/[!%]/g, "\\$&")}\\b`, "i").test(body)));
  const contentSentences = sentences.filter((s) => !GREETING.test(s.text) && !SIGNOFF.test(s.text));
  const avgLen = contentSentences.length ? words / contentSentences.length : 0;
  const uncited = sentences.filter((s) => s.needsCitation && s.factIds.length === 0).length;
  const badNums = sentences.flatMap((s) => s.badNumbers);

  const checks: CoachCheck[] = [
    { id: "sourced", label: "Factual sentences match the selected evidence", pass: uncited === 0, fix: `${uncited} sentence${uncited === 1 ? "" : "s"} underlined in red. Tie them to a fact or cut them.`, weight: 20 },
    { id: "numbers", label: "Numbers match the evidence", pass: badNums.length === 0, fix: `Remove or source: ${badNums.join(", ")}.`, weight: 10 },
    { id: "length", label: `${minW} to ${maxW} words`, pass: words >= minW && words <= maxW, fix: words < minW ? `At ${words} words it may read thin. ${followup ? "Add one line that refers back to your first email." : "Add one line on what you built."}` : `At ${words} words it is long. ${followup ? "A follow-up should be a short nudge." : "Cut to your hook, proof and ask."}`, weight: 15 },
    { id: "hook", label: "Leads with shared ground", pass: hookTerms.length === 0 || hookTerms.some((t) => opening.includes(t.toLowerCase())), fix: "Mention what you share in the first two sentences.", weight: 15 },
    { id: "ask", label: followup ? "At most one question" : "One clear question", pass: followup ? questions <= 1 : questions === 1, fix: questions === 0 ? "End with one specific question they can answer yes to." : "Keep one question; founders answer the easiest one and skip the rest.", weight: 15 },
    { id: "subject", label: "Subject under 7 words", pass: subjWords > 0 && subjWords < 7, fix: subjWords === 0 ? "Add a subject." : `Subject has ${subjWords} words. Trim it to the hook.`, weight: 10 },
    { id: "cliche", label: "No clichés", pass: cliches.length === 0, fix: `Cut "${cliches[0]}".`, weight: 10 },
    { id: "spam", label: "No spam-trigger words", pass: spam.length === 0, fix: `Avoid "${spam[0]}"; it trips spam filters.`, weight: 3 },
    { id: "readable", label: "Short sentences", pass: avgLen > 0 && avgLen <= 22, fix: `Sentences average ${Math.round(avgLen)} words. Split the longest one.`, weight: 2 },
  ];
  const score = checks.reduce((s, c) => s + (c.pass ? c.weight : 0), 0);
  return { score, checks, words };
}

export function gmailComposeUrl(to: string, subject: string, body: string) {
  const u = new URL("https://mail.google.com/mail/");
  u.searchParams.set("view", "cm");
  u.searchParams.set("fs", "1");
  if (to) u.searchParams.set("to", to);
  u.searchParams.set("su", subject);
  u.searchParams.set("body", body);
  return u.toString();
}
