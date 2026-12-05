/**
 * Grounded drafting: the facts pack, a deterministic template writer, and the
 * checks that run on every draft (LLM, template or hand-edited).
 */
import type { Company, Fact, Person, UserProfile } from "./types";
import type { Signal } from "./score";
import type { AskMode } from "./store";
import { skillLabel, tagLabel } from "./taxonomy";

/** Numbers that come from the ask itself, not from a claim. */
const ASK_NUMBERS = new Set(["15"]);

export interface PackFact {
  id: string; // founder/company fact id (f12) or user fact id (u:college:0)
  who: "you" | "founder" | "company";
  label: string; // short label for the facts column
  text: string; // full statement given to the writer
  keys: string[]; // terms that, if present in a sentence, cite this fact
  sourceUrl?: string;
}

export const ASK_LABEL: Record<AskMode, string> = { internship: "Internship", chat: "15-minute chat", contribution: "Contribution offer" };

/** Everything the writer may use. Nothing else may appear as a claim. */
export function buildPack(user: UserProfile, person: Person, company: Company, facts: Fact[]): PackFact[] {
  const pack: PackFact[] = [];
  user.colleges.forEach((c, i) => pack.push({ id: `u:college:${i}`, who: "you", label: c, text: `You study or studied at ${c}.`, keys: [c] }));
  user.pastCompanies.forEach((c, i) => pack.push({ id: `u:employer:${i}`, who: "you", label: `Worked at ${c}`, text: `You worked or interned at ${c}.`, keys: [c] }));
  user.communities.forEach((c, i) => pack.push({ id: `u:community:${i}`, who: "you", label: c, text: `You are part of ${c}.`, keys: [c] }));
  if (user.hometown) pack.push({ id: "u:hometown", who: "you", label: `From ${user.hometown}`, text: `You are from ${user.hometown}.`, keys: [user.hometown] });
  user.projects.filter((p) => p.name).forEach((p, i) =>
    pack.push({ id: `u:project:${i}`, who: "you", label: p.name, text: `You built ${p.name}: ${p.summary}.`, keys: [p.name, ...numbersIn(p.summary)] }),
  );
  if (user.headline) pack.push({ id: "u:headline", who: "you", label: "Your one-liner", text: user.headline, keys: [] });
  if (user.skills.length) pack.push({ id: "u:skills", who: "you", label: "Your skills", text: `Your skills: ${user.skills.map(skillLabel).join(", ")}.`, keys: user.skills.map(skillLabel) });

  for (const f of facts.filter((x) => x.entity === `person:${person.id}` && x.type !== "role"))
    pack.push({ id: f.id, who: "founder", label: f.value, text: `${person.name}: ${f.value}.`, keys: factKeys(f), sourceUrl: f.sourceUrl });
  for (const f of facts.filter((x) => x.entity === `company:${company.id}`))
    pack.push({ id: f.id, who: "company", label: f.value, text: `${company.name}: ${f.value}.`, keys: factKeys(f), sourceUrl: f.sourceUrl });
  return pack;
}

function factKeys(f: Fact): string[] {
  if (["college", "past_employer", "hometown", "community"].includes(f.type)) return [f.value];
  // funding/product/notable: money amounts, numbers and capitalised names
  const caps = (f.value.match(/\b[A-Z][A-Za-z0-9]+(?:\s[A-Z][A-Za-z0-9]+)*/g) ?? []).filter((w) => !["Raised", "Hiring", "Built", "Grew", "Was", "Wrote", "Open", "Founded", "Bootstrapped", "Scaled"].includes(w.split(" ")[0]));
  return [...numbersIn(f.value), ...caps];
}

export function numbersIn(s: string): string[] {
  return s.match(/[$₹]?\d[\d,.]*\s?(?:M|K|k|million|crore|%|ms)?/g)?.map((x) => x.trim().replace(/[.,]$/, "")) ?? [];
}

const lc = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** "Final-year CS student at IIT Madras who builds X" -> "a final-year CS student who builds X" (drops the college if the hook names it). */
function aRole(headline: string, dropCollege?: string) {
  let h = (headline || "an engineering student").replace(/\.$/, "").trim();
  if (dropCollege) h = h.replace(new RegExp(`\\s+(at|from)\\s+${dropCollege.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i"), "");
  h = lc(h);
  return /^(a|an|the)\s/.test(h) ? h : `${/^[aeiou]/.test(h) ? "an" : "a"} ${h}`;
}

/** Deterministic writer. Used when no LLM is configured or it fails. */
export function templateDraft(opts: { user: UserProfile; person: Person; company: Company; hook: Signal | null; ask: AskMode; pack: PackFact[]; kind: "first" | "followup1" | "followup2" }) {
  const { user, person, company, hook, ask, pack, kind } = opts;
  const first = person.name.split(" ")[0];
  const me = user.name;
  const project = user.projects.find((p) => p.name && p.summary);
  const sector = tagLabel(company.sectorTags[0] ?? "software").split(" ").map((w) => (/^[A-Z][a-z]+$/.test(w) ? w.toLowerCase() : w)).join(" ");

  if (kind !== "first") {
    const body =
      kind === "followup1"
        ? `Hi ${first},\n\nFollowing up on my note from last week in case it got buried. ${project ? `I am still working on ${project.name}, and I would be glad to show you a short demo.` : "I would still value a few minutes of your time."} ${askLine(ask, company, sector)}\n\nThanks,\n${me}`
        : `Hi ${first},\n\nOne last note from me, and then I will stop filling your inbox. If an internship is not on the cards right now, I would still be happy to build something small for ${company.name} for free and send it over. Either way, thank you for reading.\n\nBest,\n${me}`;
    return { subject: `Re: ${templateSubject(hook, user, company)}`, body };
  }

  const lines: string[] = [];
  if (hook?.kind === "college") lines.push(`Like you, I studied at ${hook.label}; I'm ${aRole(user.headline, hook.label)}.`);
  else if (hook?.kind === "employer") lines.push(`I interned at ${hook.label.replace(/^Ex-/, "")}, where you also worked, and I'm ${aRole(user.headline)}.`);
  else if (hook?.kind === "community") lines.push(`We share a community: like you, I am part of ${hook.label}.`);
  else if (hook?.kind === "hometown") lines.push(`I'm ${aRole(user.headline)}, and like you, I'm ${hook.label.replace(/^From/, "from")}.`);
  else lines.push(`I'm ${aRole(user.headline)}.`);

  const companyFact = pack.find((p) => p.who === "company" && /^Raised|^Hiring|^Open-sourced|^Grew/.test(p.label));
  if (companyFact) {
    const v = companyFact.label;
    if (v.startsWith("Hiring")) lines.push(`I saw that ${company.name} is ${lc(v)}.`);
    else if (v.startsWith("Open-sourced")) lines.push(`I liked learning that ${company.name} was ${lc(v)}.`);
    else lines.push(`I read that ${company.name} ${lc(v)}.`);
  } else {
    lines.push(`I have been reading about ${company.name}'s work in ${sector}.`);
  }

  if (project) lines.push(`Recently I built ${project.name}, ${project.summary.replace(/\.$/, "")}.`);
  if (user.skills.length) {
    const top = user.skills.slice(0, 3).map(skillLabel);
    lines.push(`Most of my work is in ${top.length > 1 ? top.slice(0, -1).join(", ") + " and " + top.at(-1) : top[0]}.`);
  }
  lines.push(askLine(ask, company, sector));

  const body = `Hi ${first},\n\n${lines.join(" ")}\n\nThanks,\n${user.name}`;
  return { subject: templateSubject(hook, user, company), body };
}

function askLine(ask: AskMode, company: Company, sector: string) {
  if (ask === "internship") return `Would you be open to a 15-minute call about an engineering internship at ${company.name}?`;
  if (ask === "chat") return `Could I have 15 minutes of your time to hear how you think about ${sector}?`;
  return `I would like to build a small prototype for ${company.name} and send it over; would that be useful?`;
}

function templateSubject(hook: Signal | null, user: UserProfile, company: Company) {
  if (hook?.kind === "college") return `${hook.label} student, keen on ${company.name}`;
  if (hook?.kind === "employer") return `${hook.label} intern, keen on ${company.name}`;
  const p = user.projects.find((x) => x.name);
  return p ? `${p.name}, and a question about ${company.name}` : `A student keen on ${company.name}`;
}

// ---------------- Checks ----------------

export interface CheckedSentence {
  text: string;
  factIds: string[];
  needsCitation: boolean;
  badNumbers: string[];
}

const GREETING = /^(hi|hello|dear|hey)\b[^.!?]*,?$/i;
const SIGNOFF = /^(thanks|thank you|best|regards|cheers|warmly|sincerely)\b/i;
const CLAIM_VERBS = /\b(studied|study|worked|work at|interned|built|raised|launched|founded|grew|scaled|won|hiring|open-sourced|led|shipped|published|wrote|from)\b/i;

/** Split a body into sentences, keeping greeting and sign-off lines as their own units. */
export function splitSentences(body: string): string[] {
  return body
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+(?=[A-Z"'(])/))
    .map((s) => s.trim())
    .filter(Boolean);
}

export function checkBody(body: string, pack: PackFact[], llmClaims: { sentence: string; factIds: string[] }[], names: string[], selected?: Set<string>): CheckedSentence[] {
  const usable = selected ? pack.filter((p) => selected.has(p.id)) : pack;
  const known = new Set(usable.map((p) => p.id));
  return splitSentences(body).map((text) => {
    const lower = text.toLowerCase();
    const ids = new Set<string>();
    for (const p of usable) if (p.keys.some((k) => k && lower.includes(k.toLowerCase()))) ids.add(p.id);
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    for (const c of llmClaims) if (norm(c.sentence) === norm(text)) c.factIds.filter((id) => known.has(id)).forEach((id) => ids.add(id));

    const isFrame = GREETING.test(text) || SIGNOFF.test(text) || names.some((n) => norm(text) === norm(n));
    const capitalised = (text.match(/(?<!^)(?<![.!?]\s)\b[A-Z][a-zA-Z0-9]+/g) ?? []).filter((w) => !["I", "I'm", "I've", "I'd", "Would", "Could"].includes(w) && !names.some((n) => n.split(" ").includes(w)));
    const nums = numbersIn(text);
    const needsCitation = !isFrame && !text.endsWith("?") && (nums.length > 0 || capitalised.length > 0 || CLAIM_VERBS.test(text));

    const cited = usable.filter((p) => ids.has(p.id)).map((p) => p.text).join(" ");
    const badNumbers = nums.filter((n) => !ASK_NUMBERS.has(n) && !cited.includes(n.replace(/\s/g, "")) && !cited.includes(n));
    return { text, factIds: [...ids], needsCitation, badNumbers };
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
export function coach(subject: string, body: string, sentences: CheckedSentence[], hookTerms: string[]): { score: number; checks: CoachCheck[]; words: number } {
  const core = body.replace(/^(hi|hello|dear|hey)\b[^\n]*\n/i, "").replace(/\n\s*(thanks|thank you|best|regards|cheers)[\s\S]*$/i, "");
  const words = core.split(/\s+/).filter(Boolean).length;
  const lower = body.toLowerCase();
  const questions = (body.match(/\?/g) ?? []).length;
  const opening = splitSentences(core).slice(0, 2).join(" ").toLowerCase();
  const subjWords = subject.trim().split(/\s+/).filter(Boolean).length;
  const cliches = CLICHES.filter((c) => lower.includes(c));
  const spam = SPAM.filter((s) => (s.length > 4 ? lower.includes(s) : new RegExp(`\\b${s.replace(/[!%]/g, "\\$&")}\\b`, "i").test(body)));
  const contentSentences = sentences.filter((s) => !GREETING.test(s.text) && !SIGNOFF.test(s.text));
  const avgLen = contentSentences.length ? words / contentSentences.length : 0;
  const uncited = sentences.filter((s) => s.needsCitation && s.factIds.length === 0).length;
  const badNums = sentences.flatMap((s) => s.badNumbers);

  const checks: CoachCheck[] = [
    { id: "sourced", label: "Every claim has a source", pass: uncited === 0, fix: `${uncited} sentence${uncited === 1 ? "" : "s"} underlined in red. Tie them to a fact or cut them.`, weight: 20 },
    { id: "numbers", label: "No invented numbers", pass: badNums.length === 0, fix: `Remove or source: ${badNums.join(", ")}.`, weight: 10 },
    { id: "length", label: "70 to 130 words", pass: words >= 70 && words <= 130, fix: words < 70 ? `At ${words} words it may read thin. Add one line on what you built.` : `At ${words} words it is long. Cut to your hook, proof and ask.`, weight: 15 },
    { id: "hook", label: "Leads with shared ground", pass: hookTerms.length === 0 || hookTerms.some((t) => opening.includes(t.toLowerCase())), fix: "Mention what you share in the first two sentences.", weight: 15 },
    { id: "ask", label: "One clear question", pass: questions === 1, fix: questions === 0 ? "End with one specific question they can answer yes to." : "Keep one question; founders answer the easiest one and skip the rest.", weight: 15 },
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
