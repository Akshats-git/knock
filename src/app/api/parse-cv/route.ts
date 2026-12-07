import { extractTextItems, type StructuredTextItem } from "unpdf";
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
  projects: z.array(z.object({ name: z.string(), details: z.array(z.string()).catch([]) })).catch([]),
});

const str = { type: "string" };
const strs = { type: "array", items: str };
const CV_SCHEMA = {
  type: "object",
  properties: {
    name: str, headline: str, colleges: strs, pastCompanies: strs, skills: strs,
    interests: { type: "array", items: { type: "string", enum: [...DOMAIN_TAGS] } },
    communities: strs, hometown: str, currentCity: str,
    projects: { type: "array", items: { type: "object", properties: { name: str, details: strs }, required: ["name", "details"] } },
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
 "projects": [{"name": string, "details": string[]}]}
Include every project in CV order. For each project, copy every descriptive bullet or line into its details array in the original order and wording, including technologies, links and numbers. Use one item per bullet or standalone line. Join wrapped text within the same bullet. Omit the bullet marker and keep the title in name.`;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("cv");
  if (!(file instanceof File)) return Response.json({ error: "Attach a PDF in the cv field." }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return Response.json({ error: "That PDF is over 5 MB. Export a smaller copy and try again." }, { status: 413 });

  let lines: CvLine[];
  try {
    const { items } = await extractTextItems(new Uint8Array(await file.arrayBuffer()));
    lines = items.flatMap(readLines);
  } catch {
    return Response.json({ error: "Could not read that PDF. Try another export, or fill the fields by hand." }, { status: 422 });
  }
  const text = lines.map(line => line.text).join("\n");
  if (text.trim().length < 80)
    return Response.json({ error: "This PDF has almost no text, which usually means it is a scanned image. Fill the fields by hand instead." }, { status: 422 });

  const llm = await llmJSON<unknown>({ system: SYSTEM, user: text.slice(0, 16000), schema: CV_SCHEMA, model: extractModel(), signal: req.signal, temperature: 0, contextSize: text.length > 8000 ? 8192 : undefined });
  const parsed = llm && Extracted.safeParse(llm.data);
  const raw = parsed?.success ? parsed.data : heuristic(text);
  const bulletProjects = projectsFromBullets(lines);
  const byName = new Map(bulletProjects.map(project => [project.name.toLowerCase(), project]));
  const projects = raw.projects.length ? raw.projects.map(project => {
    const fromPdf = byName.get(project.name.trim().toLowerCase());
    return fromPdf && fromPdf.details.length > project.details.length ? fromPdf : project;
  }) : bulletProjects;
  const interestEvidence = parsed?.success ? text : [
    interestText(lines),
    ...projects.flatMap(project => [project.name, ...project.details]),
  ].join("\n");
  const interestCandidates = parsed?.success ? raw.interests : DOMAIN_TAGS;

  const profile = {
    name: raw.name.trim(),
    headline: raw.headline.trim(),
    colleges: uniq(raw.colleges.map(canonCollege)),
    pastCompanies: uniq(raw.pastCompanies.map(canonCompany)),
    skills: uniq(raw.skills.map((s) => toSkillTag(s) ?? s.toLowerCase().trim()).filter(Boolean)),
    interests: uniq(interestCandidates.filter(t => (DOMAIN_TAGS as readonly string[]).includes(t) && interestHasEvidence(t, interestEvidence))),
    communities: uniq(raw.communities.map((c) => c.trim()).filter(Boolean)),
    hometown: raw.hometown ? canonCity(raw.hometown) : "",
    currentCity: raw.currentCity ? canonCity(raw.currentCity) : "",
    projects: projects.map(({ name, details }) => ({
      name: name.trim(),
      summary: details.map((line) => line.trim()).filter(Boolean).join("\n"),
    })),
  };
  return Response.json({ profile, via: llm && parsed?.success ? `llm:${llm.model}` : "rules", chars: text.length });
}

type CvLine = { text: string; x: number };

function readLines(items: StructuredTextItem[]): CvLine[] {
  const lines: CvLine[] = [];
  let text = "";
  let x = 0;
  items.forEach((item, index) => {
    if (!text.trim() && item.str.trim()) x = item.x;
    text += item.str;
    if (item.hasEOL || index === items.length - 1) {
      if (text.trim()) lines.push({ text: text.replace(/\s+/g, " ").trim(), x });
      text = "";
    }
  });
  return lines;
}

const PROJECTS_HEADING = /^(?:(?:selected|personal|academic|technical|software|key) )*projects\s*:?$/i;
const OTHER_HEADING = /^(?:education|(?:(?:technical|professional|work|relevant) )?(?:skills|experience)|internships|employment|certifications?|publications|awards|achievements|honors|(?:extra)?curricular(?: activities)?|volunteering|leadership|languages|interests|references)(?: & (?:awards|honors|achievements|certifications|activities|interests))?\s*:?$/i;
const BULLET = /^(?:[•●▪◦‣·]\s*|[-–—*]\s+)(.+)$/;

function interestText(lines: CvLine[]) {
  const start = lines.findIndex(line => /^interests\s*(?::|$)/i.test(line.text));
  if (start === -1) return "";
  const inline = lines[start].text.replace(/^interests\s*:?\s*/i, "");
  const section = lines.slice(start + 1);
  const end = section.findIndex(line => OTHER_HEADING.test(line.text) || PROJECTS_HEADING.test(line.text));
  return [inline, ...section.slice(0, end === -1 ? section.length : end).map(line => line.text)].join("\n");
}

/** Read explicitly marked project lists and keep the wording from the PDF. */
function projectsFromBullets(lines: CvLine[]): z.infer<typeof Extracted>["projects"] {
  const projects: z.infer<typeof Extracted>["projects"] = [];
  let inProjects = false;
  let title: CvLine | undefined;
  let details: string[] | undefined;
  let bulletX = 0;
  for (const line of lines) {
    const startsProjects = PROJECTS_HEADING.test(line.text);
    if (startsProjects || OTHER_HEADING.test(line.text)) {
      inProjects = startsProjects;
      title = undefined;
      details = undefined;
      continue;
    }
    if (!inProjects) continue;
    const bullet = line.text.match(BULLET)?.[1];
    if (bullet && title) {
      if (!details) {
        details = [];
        projects.push({ name: title.text, details });
      }
      details.push(bullet);
      bulletX = line.x;
    } else if (!bullet && title && details && line.x > title.x && line.x >= bulletX) {
      details[details.length - 1] += ` ${line.text}`;
    } else if (!bullet) {
      title = line;
      details = undefined;
    }
  }
  return projects;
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
