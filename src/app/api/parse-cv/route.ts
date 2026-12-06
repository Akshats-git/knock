import { extractText } from "unpdf";
import { z } from "zod";
import { extractModel, llmJSON } from "@/lib/llm";
import { canonCity, canonCollege, canonCompany, findCityMentions, findKnownColleges, findKnownCompanies } from "@/lib/normalize";
import { DOMAIN_TAGS, SKILL_TAGS, interestHasEvidence, toSkillTag } from "@/lib/taxonomy";

export const maxDuration = 180;

const Extracted = z.object({
  name: z.string().catch(""),
  headline: z.string().catch(""),
  colleges: z.array(z.string()).catch([]),
  pastCompanies: z.array(z.string()).catch([]),
  skills: z.array(z.string()).catch([]),
  interests: z.array(z.string()).catch([]),
  communities: z.array(z.string()).catch([]),
  hometown: z.string().catch(""),
  currentCity: z.string().catch(""),
  projects: z.array(z.object({ name: z.string(), summary: z.string() })).catch([]),
});

const str = { type: "string" };
const strs = { type: "array", items: str };
const CV_SCHEMA = {
  type: "object",
  properties: {
    name: str, headline: str, colleges: strs, pastCompanies: strs, skills: strs,
    interests: { type: "array", items: { type: "string", enum: [...DOMAIN_TAGS] } },
    communities: strs, hometown: str, currentCity: str,
    projects: { type: "array", items: { type: "object", properties: { name: str, summary: str }, required: ["name", "summary"] } },
  },
  required: ["name", "headline", "colleges", "pastCompanies", "skills", "interests", "communities", "hometown", "currentCity", "projects"],
};

const SYSTEM = `You extract facts from a student's CV into JSON. Only include what the CV states; never guess.
Return exactly these keys:
{"name": string, "headline": string (one line, max 14 words, written from the CV),
 "colleges": string[], "pastCompanies": string[] (employers and internships only),
 "skills": string[] (technologies), "interests": string[] (only fields the CV shows work in, chosen from: ${DOMAIN_TAGS.join(", ")}; [] if unclear),
 "communities": string[] (clubs, hackathons, competitions, open-source projects, student teams),
 "hometown": string ("" if not stated), "currentCity": string ("" if not stated),
 "projects": [{"name": string, "summary": string (one factual clause with any numbers exactly as written)}]}`;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("cv");
  if (!(file instanceof File)) return Response.json({ error: "Attach a PDF in the cv field." }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return Response.json({ error: "That PDF is over 5 MB. Export a smaller copy and try again." }, { status: 413 });

  let text = "";
  try {
    text = (await extractText(new Uint8Array(await file.arrayBuffer()), { mergePages: true })).text;
  } catch {
    return Response.json({ error: "Could not read that PDF. Try another export, or fill the fields by hand." }, { status: 422 });
  }
  if (text.trim().length < 80)
    return Response.json({ error: "This PDF has almost no text, which usually means it is a scanned image. Fill the fields by hand instead." }, { status: 422 });

  const llm = await llmJSON<unknown>({ system: SYSTEM, user: text.slice(0, 8000), schema: CV_SCHEMA, model: extractModel(), signal: req.signal, temperature: 0 });
  const parsed = llm && Extracted.safeParse(llm.data);
  const raw = parsed?.success ? parsed.data : heuristic(text);

  const profile = {
    name: raw.name.trim(),
    headline: raw.headline.trim(),
    colleges: uniq(raw.colleges.map(canonCollege)),
    pastCompanies: uniq(raw.pastCompanies.map(canonCompany)),
    skills: uniq(raw.skills.map((s) => toSkillTag(s) ?? s.toLowerCase().trim()).filter(Boolean)),
    // The schema forces the model to pick from the tag list, so it tends to fill it. Keep only tags the CV text supports.
    interests: uniq(raw.interests.filter((t) => (DOMAIN_TAGS as readonly string[]).includes(t) && interestHasEvidence(t, text))),
    communities: uniq(raw.communities.map((c) => c.trim()).filter(Boolean)),
    hometown: raw.hometown ? canonCity(raw.hometown) : "",
    currentCity: raw.currentCity ? canonCity(raw.currentCity) : "",
    projects: raw.projects.slice(0, 4),
  };
  return Response.json({ profile, via: llm && parsed?.success ? `llm:${llm.model}` : "rules", chars: text.length });
}

function uniq(a: string[]) {
  return [...new Set(a.filter(Boolean))];
}

function heuristic(text: string): z.infer<typeof Extracted> {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const words = text.toLowerCase().match(/[a-z+#.]+(?:\.js)?/g) ?? [];
  // Skill names that are also English words count only when written as a technology ("Go", not "go further").
  const AMBIGUOUS: Record<string, RegExp> = { go: /\bGo\b|\b[Gg]olang\b/, c: /(^|[\s,(/])C(?=[\s,)/]|$)/m, react: /\bReact(\.js|JS)?\b/, swift: /\bSwift\b/, rust: /\bRust\b/, java: /\bJava\b/ };
  const skills = uniq(words.map((w) => toSkillTag(w.replace(/[.,]$/, ""))).filter((x): x is string => Boolean(x) && (SKILL_TAGS as readonly string[]).includes(x!) && (!AMBIGUOUS[x!] || AMBIGUOUS[x!].test(text))));
  const communities = uniq(
    lines.filter((l) => /hackathon|olympiad|club|society|team|contributor|google summer of code|gsoc|icpc|smart india/i.test(l) && l.length < 90).slice(0, 5),
  );
  const cities = findCityMentions(text);
  return {
    name: lines[0]?.length < 40 ? lines[0] : "",
    headline: "",
    colleges: findKnownColleges(text),
    pastCompanies: findKnownCompanies(text),
    skills,
    interests: [],
    communities,
    hometown: "",
    currentCity: cities[0] ?? "",
    projects: [],
  };
}
