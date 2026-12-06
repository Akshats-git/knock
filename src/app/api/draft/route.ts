import { z } from "zod";
import { llmJSON } from "@/lib/llm";
import { companyById, facts, personById } from "@/lib/data";
import { commonGround } from "@/lib/score";
import { ASK_LABEL, CLICHES, buildPack, checkBody, templateDraft } from "@/lib/draft";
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

const Out = z.object({
  subject: z.string(),
  body: z.string(),
  claims: z.array(z.object({ sentence: z.string(), factIds: z.array(z.string()) })).catch([]),
});

const DRAFT_SCHEMA = {
  type: "object",
  properties: {
    subject: { type: "string" },
    body: { type: "string" },
    claims: { type: "array", items: { type: "object", properties: { sentence: { type: "string" }, factIds: { type: "array", items: { type: "string" } } }, required: ["sentence", "factIds"] } },
  },
  required: ["subject", "body", "claims"],
};

const SYSTEM = `You write short cold emails from an engineering student in India to a startup founder.
Hard rules:
- Use ONLY the facts in FACTS. Every sentence that states a fact must be backed by one or more fact ids. Never invent numbers, names, dates, or achievements.
- 70 to 130 words in the body, excluding greeting and sign-off. Plain, specific, warm, not salesy.
- Open with the HOOK in the first or second sentence if one is given.
- Include one sentence on what the student built, using a project fact.
- End with exactly one specific question matching ASK. No other question marks.
- Subject: under 7 words, no clickbait.
- Never use: ${CLICHES.slice(0, 10).join("; ")}.
- Greeting "Hi <first name>," and sign-off "Thanks,\\n<student full name>".
Return JSON: {"subject": string, "body": string (use \\n for line breaks), "claims": [{"sentence": string (exact sentence from body), "factIds": string[]}]}`;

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
  const names = [profile.name, person.name, person.name.split(" ")[0], profile.name.split(" ")[0]];

  const userMsg = [
    `STUDENT: ${profile.name}`,
    `FOUNDER: ${person.name}, ${person.role}, ${company.name}`,
    `COMPANY: ${company.name}: ${company.description}`,
    `HOOK: ${hook ? hook.detail + ` (fact ids: ${hook.factIds.join(", ") || "none"})` : "none; lead with what the student built"}`,
    `ASK: ${ASK_LABEL[ask]}${ask === "contribution" ? " (offer to build a small prototype for their product)" : ""}`,
    kind !== "first" ? `THIS IS A ${kind === "followup1" ? "DAY-4" : "DAY-9, FINAL"} FOLLOW-UP to this first email; 40-70 words, no new claims beyond FACTS, reference the first email briefly:\n${firstEmail ?? ""}` : "",
    edits ? `The student edited the previous draft. Keep every sentence they wrote unless it breaks a rule:\n${edits}` : "",
    "FACTS:",
    ...pack.map((p) => `[${p.id}] ${p.text}`),
  ].filter(Boolean).join("\n");

  const llm = await llmJSON<unknown>({ system: SYSTEM, user: userMsg, schema: DRAFT_SCHEMA, temperature: 0.5 });
  let subject: string, body: string, claims: { sentence: string; factIds: string[] }[] = [], source: "llm" | "template" = "template";
  const llmOut = llm ? Out.safeParse(llm.data) : null;
  if (llmOut?.success) {
    ({ subject, body, claims } = llmOut.data);
    source = "llm";
  } else {
    ({ subject, body } = templateDraft({ user: profile, person, company, hook, ask, pack, kind }));
  }

  // Server-side grounding check. If the LLM invented numbers, fall back to the template.
  let checked = checkBody(body, pack, claims, names);
  if (source === "llm" && checked.some((s) => s.badNumbers.length)) {
    ({ subject, body } = templateDraft({ user: profile, person, company, hook, ask, pack, kind }));
    claims = [];
    source = "template";
    checked = checkBody(body, pack, claims, names);
  }

  return Response.json({
    subject,
    body,
    claims: checked.map((s) => ({ sentence: s.text, factIds: s.factIds })),
    source,
    model: source === "llm" ? llm?.model : undefined,
    factIds: pack.map((p) => p.id),
  });
}
