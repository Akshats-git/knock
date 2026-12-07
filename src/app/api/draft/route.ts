import { z } from "zod";
import { llmJSON } from "@/lib/llm";
import { companyById, facts, personById } from "@/lib/data";
import { commonGround, isRecentJobCheck } from "@/lib/score";
import { CLICHES, SLOT_ORDER, aRole, buildPack, checkBody, matchesBackground, fixNameCase, frameLetter, preferredCompanyFact, relevantProject, slotProblem, templateDraft, templateSlots, templateSubject, type SlotName } from "@/lib/draft";

export const maxDuration = 180;

const Req = z.object({
  profile: z.object({
    name: z.string().trim().min(1), email: z.string().default(""), headline: z.string(),
    colleges: z.array(z.string()), pastCompanies: z.array(z.string()), communities: z.array(z.string()),
    interests: z.array(z.string()), skills: z.array(z.string()), hometown: z.string(), currentCity: z.string(),
    projects: z.array(z.object({ name: z.string(), summary: z.string() })),
    preferences: z.object({ stages: z.array(z.enum(["pre-seed", "seed", "series-a", "series-b", "later"])), cities: z.array(z.string()), remoteOk: z.boolean() }),
  }),
  personId: z.string(),
  hook: z.string().nullable(), // signal label, or null for "lead with what I built"
  ask: z.enum(["internship", "chat", "contribution"]),
  kind: z.enum(["first", "followup1", "followup2"]).default("first"),
  selected: z.array(z.string()).optional(), // pack fact ids the user ticked
  edits: z.string().optional(), // the user's edited body, kept as constraints
  firstEmail: z.string().optional(), // for follow-ups
});

const str = { type: "string" };
// Small local models are far more reliable filling named slots than writing a whole email.
const SLOT_SCHEMA = {
  type: "object",
  properties: { subject: str, hook: str, company: str, built: str, extra: str, ask: str },
  required: ["subject", "hook", "company", "built", "extra", "ask"],
};
const FOLLOWUP_SCHEMA = { type: "object", properties: { paragraph: str }, required: ["paragraph"] };

const SYSTEM = `You help an engineering student in India write a short cold email to a startup founder.
Write as the student ("I"), speaking to the founder ("you"). Plain, specific, warm. No greeting and no sign-off: those are added for you.
Use ONLY the FACTS given. Never invent achievements, numbers, dates or names. Copy names exactly as written in FACTS.
Never use: ${[...CLICHES.slice(0, 8), "excited", "passionate", "innovative"].join("; ")}.`;

const ASK_SPEC = {
  internship: (c: string) => `ask if they would be open to a 15-minute call about an engineering internship at ${c}`,
  chat: () => `ask for 15 minutes of their time to learn how they think about their field`,
  contribution: (c: string) => `offer to build a small prototype for ${c}'s product and ask if that would be useful`,
};

export async function POST(req: Request) {
  const parsed = Req.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Bad request" }, { status: 400 });
  const { profile, personId, hook: hookLabel, ask, kind, selected, edits, firstEmail } = parsed.data;
  const person = personById.get(personId);
  const company = person && companyById.get(person.companyId);
  if (!person || !company) return Response.json({ error: "Unknown founder" }, { status: 404 });

  const cg = commonGround(profile, person, company, facts);
  const fullPack = buildPack(profile, person, company, facts);
  const pack = selected ? fullPack.filter(p => selected.includes(p.id)) : fullPack;
  const hook = cg.signals.find(signal => {
    if (signal.label !== hookLabel || signal.kind === "city" || !signal.factIds.every(id => pack.some(f => f.id === id))) return false;
    const kind = signal.kind === "employer" ? "past_employer" : signal.kind;
    const label = signal.label.replace(/^(Ex-|From )/, "");
    return pack.some(f => (f.id === `u:${signal.kind}` || f.id.startsWith(`u:${signal.kind}:`)) && matchesBackground(kind, f.keys[0], label));
  }) ?? null;
  const project = relevantProject(profile, company, pack);
  const projectId = project ? `u:project:${profile.projects.indexOf(project)}` : null;
  const writerFacts = pack.filter(f => (!f.id.startsWith("u:project:") || f.id === projectId)
    && (f.kind !== "hiring" || (f.jobListing && f.checkedAt && isRecentJobCheck(f.checkedAt))));
  const writerProfile = { ...profile, headline: pack.some(f => f.id === "u:headline") ? profile.headline : "" };
  const first = person.name.split(" ")[0];
  const names = [profile.name, person.name, first, profile.name.split(" ")[0]];
  const factsBlock = ["FACTS:", ...writerFacts.map((p) => `- ${p.text}`)].join("\n");

  let subject: string;
  let body: string;
  let source: "llm" | "template" = "template";
  let model: string | undefined;
  const replaced: { slot: string; reason: string }[] = [];

  if (kind === "first") {
    const hookTerm = hook ? hook.label.replace(/^(Ex-|From )/, "") : null;
    const companyFact = preferredCompanyFact(writerFacts, project);
    const fallback = templateSlots({ user: writerProfile, company, hook, ask, pack });
    const user = [
      `STUDENT: ${profile.name}. ${writerProfile.headline}`,
      `FOUNDER: ${person.name}, ${person.role} at ${company.name}. ${company.name}: ${company.description}`,
      "",
      `Write these, each as ONE sentence. You are ${profile.name.split(" ")[0]} writing TO ${first}: every sentence except the ask uses "I" or "my", and calls ${first} "you". Never write ${first}'s name.`,
      `- hook: ${hook ? `open with what you share, for example "Like you, I ..." (${hook.detail.replace(/^You and \w+ both/, "you both").replace(/^You /, "you ")}). It must contain the words "${hookTerm}". Say only that you share it: you did not work or study together, so never write "we" or describe what ${first} did there.` : "introduce yourself in one line using your one-liner."}`,
      `- company: "I read that ${company.name} ...". ${companyFact ? `Use this product fact: ${companyFact.text}` : "Use a sourced product or technical detail if available. Leave this empty if the only details are funding, historical milestones, or generic praise."}`,
      `- built: "I built ..." using the selected project ${project?.name ?? "(none; leave empty)"}, quoting one relevant detail with its numbers exactly as written (15 to 35 words).`,
      `- extra: "My work is mostly in ..." naming two or three of your skills that fit ${company.name}.`,
      `- ask: one question that ${ASK_SPEC[ask](company.name)}. 12 to 25 words, ends with "?".`,
      `- subject: 3 to 6 words, no clickbait.`,
      edits ? `\nThe student edited an earlier version. Reuse their sentences where they fit:\n${edits}` : "",
      "",
      factsBlock,
    ].join("\n");

    const llm = await llmJSON<Record<string, string>>({ system: SYSTEM, user, schema: SLOT_SCHEMA, signal: req.signal, temperature: 0.4 });
    if (llm?.data && typeof llm.data === "object" && !Array.isArray(llm.data)) {
      source = "llm";
      model = llm.model;
      const ctx = { pack: writerFacts, names, company: company.name, hookTerm, founder: person.name };
      const slots = Object.fromEntries(
        SLOT_ORDER.map((k: SlotName) => {
          const text = fixNameCase(String(llm.data[k] ?? "").replace(/\s+/g, " ").trim(), pack);
          if (k === "built" && !project) return [k, ""];
          const wrongProduct = k === "company" && companyFact && !checkBody(text, writerFacts, names).some(s => s.factIds.includes(companyFact.id));
          const problem = wrongProduct ? "does not use the selected product fact"
            : k === "built" && project && !text.toLowerCase().includes(project.name.toLowerCase()) ? "does not name the selected project"
              : slotProblem(k, text, ctx);
          if (problem) {
            if (fallback[k] || text) replaced.push({ slot: k, reason: problem });
            return [k, fallback[k]];
          }
          return [k, text];
        }),
      ) as Record<SlotName, string>;
      // A bare "Like you, I worked at X." says nothing about who is writing: add the one-liner.
      if (writerProfile.headline && hook && slots.hook && slots.hook.split(/\s+/).length < 12 && !/\bI'm\b/.test(slots.hook)) {
        slots.hook = `${slots.hook.replace(/[.;,]?$/, ".")} I'm ${aRole(profile.headline, hook.kind === "college" ? hook.label : undefined)}.`;
      }
      const subj = String(llm.data.subject ?? "").trim().replace(/^subject:\s*/i, "");
      const subjWords = subj.split(/\s+/).filter(Boolean).length;
      subject = subjWords >= 2 && subjWords <= 6 && !/[!?]/.test(subj) ? subj : templateSubject(hook, profile, company, pack);
      body = frameLetter(first, SLOT_ORDER.map((k) => slots[k]).filter(Boolean).join(" "), profile.name);
      // If the model's sentences were almost all replaced, say so plainly.
      if (replaced.length >= 4) {
        source = "template";
        model = undefined;
      }
    } else {
      ({ subject, body } = templateDraft({ user: writerProfile, person, company, hook, ask, pack, kind }));
    }
  } else {
    const tpl = templateDraft({ user: writerProfile, person, company, hook, ask, pack, kind });
    subject = tpl.subject;
    body = tpl.body;
    const user = [
      `Write a ${kind === "followup1" ? "polite day-4 follow-up" : "final, day-9 follow-up that says this is the last note"} to ${person.name} about this first email:`,
      firstEmail ?? "",
      `One short paragraph, 30 to 60 words, with no greeting and no sign-off (they are added for you). Refer back to the first email; you have not spoken before, so never mention a conversation or call that happened. Add no new claims beyond FACTS. At most one question. ${kind === "followup2" ? `Offer to build something small for ${company.name}.` : ""}`,
      "",
      factsBlock,
    ].join("\n");
    const llm = await llmJSON<{ paragraph: string }>({ system: SYSTEM, user, schema: FOLLOWUP_SCHEMA, signal: req.signal, temperature: 0.4 });
    // The letter frame adds the greeting and sign-off; the model writes them anyway, so trim them off.
    const para = fixNameCase(typeof llm?.data?.paragraph === "string" ? llm.data.paragraph : "", pack)
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^(hi|hello|dear|hey)\s+[^,.!]{1,40}[,.!]\s*/i, "")
      .replace(/\s*(thanks|thank you|best|regards|best regards|warm regards|cheers),?\s+[A-Z][\w.]*(\s+[A-Z][\w.]*)?\.?$/i, "")
      .replace(new RegExp(`(?<=[.!?])\\s*[-–]?\\s*(${[profile.name, profile.name.split(" ")[0]].filter(Boolean).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\.?$`), "")
      .replace(/^./, (c) => c.toUpperCase());
    const refersBack = /\b(note|email|message|wrote|following up|follow-up|follow up|last)\b/i.test(para);
    const paraOut = para && !refersBack ? `Following up on my note from last week. ${para}` : para;
    const words = para.split(/\s+/).filter(Boolean).length;
    const checked = checkBody(para, writerFacts, names);
    const bad = checked.find((s) => s.badNumbers.length || (s.needsCitation && !s.factIds.length));
    const problem = !llm
      ? null
      : words < 20 ? "too short"
      : words > 90 ? "too long"
      : (para.match(/\?/g) ?? []).length > 1 ? "more than one question"
      : CLICHES.some((c) => para.toLowerCase().includes(c)) ? "cliché"
      : /^(hi|hello|dear)\b/i.test(para) ? "greeting inside the paragraph"
      : /\b(our|the) (previous |last |earlier )?(conversation|call|chat|meeting)\b|\bwe (spoke|talked|met)\b/i.test(para) ? "claims a conversation that never happened"
      : bad ? (bad.badNumbers.length ? `unsupported number ${bad.badNumbers[0]}` : `no source for "${bad.text.slice(0, 60)}"`)
      : null;
    if (llm && !problem) {
      body = frameLetter(first, paraOut, profile.name, kind === "followup2" ? "Best" : "Thanks");
      source = "llm";
      model = llm.model;
    } else if (llm && problem) replaced.push({ slot: "paragraph", reason: problem });
  }

  const checked = checkBody(body, pack, names);
  return Response.json({
    subject,
    body,
    hook: hook?.label ?? null,
    claims: checked.map((s) => ({ sentence: s.text, factIds: s.factIds })),
    source,
    model,
    replaced,
    factIds: pack.map((p) => p.id),
  });
}
