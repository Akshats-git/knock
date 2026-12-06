import { z } from "zod";
import { llmJSON } from "@/lib/llm";
import { companyById, facts, personById } from "@/lib/data";
import { commonGround } from "@/lib/score";
import { CLICHES, SLOT_ORDER, aRole, buildPack, checkBody, fixNameCase, frameLetter, slotProblem, templateDraft, templateSlots, templateSubject, type SlotName } from "@/lib/draft";
import type { UserProfile } from "@/lib/types";

export const maxDuration = 60;

const Req = z.object({
  profile: z.custom<UserProfile>((v) => typeof v === "object" && v !== null && "name" in v),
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
  const parsed = Req.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Bad request" }, { status: 400 });
  const { profile, personId, hook: hookLabel, ask, kind, selected, edits, firstEmail } = parsed.data;
  const person = personById.get(personId);
  const company = person && companyById.get(person.companyId);
  if (!person || !company) return Response.json({ error: "Unknown founder" }, { status: 404 });

  const cg = commonGround(profile, person, company, facts);
  const hook = hookLabel ? (cg.signals.find((s) => s.label === hookLabel) ?? null) : null;
  const fullPack = buildPack(profile, person, company, facts);
  const pack = selected?.length ? fullPack.filter((p) => selected.includes(p.id) || (hook && hook.factIds.includes(p.id))) : fullPack;
  const first = person.name.split(" ")[0];
  const names = [profile.name, person.name, first, profile.name.split(" ")[0]];
  const factsBlock = ["FACTS:", ...pack.map((p) => `- ${p.text}`)].join("\n");

  let subject: string;
  let body: string;
  let source: "llm" | "template" = "template";
  let model: string | undefined;
  const replaced: { slot: string; reason: string }[] = [];

  if (kind === "first") {
    const hookTerm = hook ? hook.label.replace(/^(Ex-|From )/, "") : null;
    const fallback = templateSlots({ user: profile, company, hook, ask, pack });
    const user = [
      `STUDENT: ${profile.name}. ${profile.headline}`,
      `FOUNDER: ${person.name}, ${person.role} at ${company.name}. ${company.name}: ${company.description}`,
      "",
      `Write these, each as ONE sentence. You are ${profile.name.split(" ")[0]} writing TO ${first}: every sentence except the ask uses "I" or "my", and calls ${first} "you". Never write ${first}'s name.`,
      `- hook: ${hook ? `open with what you share, for example "Like you, I ..." (${hook.detail.replace(/^You and \w+ both/, "you both").replace(/^You /, "you ")}). It must contain the words "${hookTerm}". Say only that you share it: you did not work or study together, so never write "we" or describe what ${first} did there.` : "introduce yourself in one line using your one-liner."}`,
      `- company: "I read that ${company.name} ..." or "I noticed ${company.name} ...", using a fact about ${company.name}.`,
      `- built: "I built ..." using one project fact, with its full detail and its numbers exactly as written (15 to 35 words).`,
      `- extra: "My work is mostly in ..." naming two or three of your skills that fit ${company.name}.`,
      `- ask: one question that ${ASK_SPEC[ask](company.name)}. 12 to 25 words, ends with "?".`,
      `- subject: 3 to 6 words, no clickbait.`,
      edits ? `\nThe student edited an earlier version. Reuse their sentences where they fit:\n${edits}` : "",
      "",
      factsBlock,
    ].join("\n");

    const llm = await llmJSON<Record<string, string>>({ system: SYSTEM, user, schema: SLOT_SCHEMA, temperature: 0.4 });
    if (llm) {
      source = "llm";
      model = llm.model;
      const ctx = { pack, names, company: company.name, hookTerm, founder: person.name };
      const slots = Object.fromEntries(
        SLOT_ORDER.map((k: SlotName) => {
          const text = fixNameCase(String(llm.data[k] ?? "").replace(/\s+/g, " ").trim(), pack);
          const problem = slotProblem(k, text, ctx);
          if (problem) {
            if (fallback[k] || text) replaced.push({ slot: k, reason: problem });
            return [k, fallback[k]];
          }
          return [k, text];
        }),
      ) as Record<SlotName, string>;
      // A bare "Like you, I worked at X." says nothing about who is writing: add the one-liner.
      if (hook && slots.hook && slots.hook.split(/\s+/).length < 12 && !/\bI'm\b/.test(slots.hook)) {
        slots.hook = `${slots.hook.replace(/[.;,]?$/, ".")} I'm ${aRole(profile.headline, hook.kind === "college" ? hook.label : undefined)}.`;
      }
      const subj = String(llm.data.subject ?? "").trim().replace(/^subject:\s*/i, "");
      const subjWords = subj.split(/\s+/).filter(Boolean).length;
      subject = subjWords >= 2 && subjWords <= 6 && !/[!?]/.test(subj) ? subj : templateSubject(hook, profile, company);
      body = frameLetter(first, SLOT_ORDER.map((k) => slots[k]).filter(Boolean).join(" "), profile.name);
      // If the model's sentences were almost all replaced, say so plainly.
      if (replaced.length >= 4) {
        source = "template";
        model = undefined;
      }
    } else {
      ({ subject, body } = templateDraft({ user: profile, person, company, hook, ask, pack, kind }));
    }
  } else {
    const tpl = templateDraft({ user: profile, person, company, hook, ask, pack, kind });
    subject = tpl.subject;
    body = tpl.body;
    const user = [
      `Write a ${kind === "followup1" ? "polite day-4 follow-up" : "final, day-9 follow-up that says this is the last note"} to ${person.name} about this first email:`,
      firstEmail ?? "",
      `One short paragraph, 30 to 60 words. Refer back to the first email. Add no new claims beyond FACTS. At most one question. ${kind === "followup2" ? `Offer to build something small for ${company.name}.` : ""}`,
      "",
      factsBlock,
    ].join("\n");
    const llm = await llmJSON<{ paragraph: string }>({ system: SYSTEM, user, schema: FOLLOWUP_SCHEMA, temperature: 0.4 });
    const para = llm?.data.paragraph?.replace(/\s+/g, " ").trim() ?? "";
    const words = para.split(/\s+/).filter(Boolean).length;
    const checked = checkBody(para, pack, [], names);
    const ok =
      llm && words >= 20 && words <= 90 && (para.match(/\?/g) ?? []).length <= 1 &&
      !CLICHES.some((c) => para.toLowerCase().includes(c)) && !/^(hi|hello|dear)\b/i.test(para) &&
      checked.every((s) => !s.badNumbers.length && !(s.needsCitation && !s.factIds.length));
    if (ok) {
      body = frameLetter(first, para, profile.name, kind === "followup2" ? "Best" : "Thanks");
      source = "llm";
      model = llm.model;
    } else if (llm) replaced.push({ slot: "paragraph", reason: "failed checks" });
  }

  const checked = checkBody(body, pack, [], names);
  return Response.json({
    subject,
    body,
    claims: checked.map((s) => ({ sentence: s.text, factIds: s.factIds })),
    source,
    model,
    replaced,
    factIds: pack.map((p) => p.id),
  });
}
