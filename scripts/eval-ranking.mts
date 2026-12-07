import { EMPTY_PROFILE, SAMPLE_PROFILES } from "../src/data/sample-profiles";
import { companies, contacts, facts, people } from "../src/lib/data";
import { buildPack, checkBody, templateDraft } from "../src/lib/draft";
import { groupFounders, hasSharedGround, rankForDiscovery, rankFounders, type Ranked } from "../src/lib/score";
import type { UserProfile } from "../src/lib/types";

// Editorial labels were assigned from the student's stated interests and the company product.
// College, contact status and the rank itself do not determine these labels.
const profiles: { label: string; profile: UserProfile; relevant: string[] }[] = [
  {
    label: "Riya (voice, agents and observability)", profile: SAMPLE_PROFILES.riya,
    relevant: ["signoz", "bolna", "sarvam", "smallest", "gnani", "composio", "truefoundry", "pipeshift", "simplismart"],
  },
  {
    label: "Arjun (payments and internal tools)", profile: SAMPLE_PROFILES.arjun,
    relevant: ["dodo", "cashfree", "chargebee", "appsmith", "nanonets"],
  },
  {
    label: "Meera (healthcare delivery)",
    profile: {
      ...EMPTY_PROFILE, name: "Meera Thomas", colleges: ["College of Engineering Trivandrum"],
      headline: "Final-year computing student building software for clinics", currentCity: "Thiruvananthapuram",
      interests: ["healthtech", "data"], skills: ["react", "typescript", "python"],
      projects: [{ name: "ClinicFlow", summary: "a React dashboard for appointments and follow-ups across community clinics" }],
      preferences: { stages: [], cities: ["Bhubaneswar", "Kochi"], remoteOk: true },
    },
    relevant: ["curebay"],
  },
  {
    label: "Dev (industrial and embedded systems)",
    profile: {
      ...EMPTY_PROFILE, name: "Dev Jadhav", colleges: ["VJTI"], headline: "Engineering student building embedded monitoring tools",
      currentCity: "Mumbai", interests: ["hardware", "climate", "ev"], skills: ["c++", "embedded", "iot", "python"],
      projects: [{ name: "PlantWatch", summary: "an embedded sensor dashboard for spotting anomalies in industrial equipment" }],
      preferences: { stages: [], cities: ["Mumbai", "Pune", "Bengaluru", "Mohali", "Hyderabad"], remoteOk: false },
    },
    relevant: ["haber", "exponent", "agnext", "skyroot"],
  },
  {
    label: "Ayaan (API and browser developer tools)",
    profile: {
      ...EMPTY_PROFILE, name: "Ayaan Shah", colleges: ["Institute of Engineering and Technology Lucknow"],
      headline: "Software engineering student working on web testing and API tooling", currentCity: "Lucknow",
      interests: ["devtools", "api", "open-source"], skills: ["typescript", "react", "nodejs", "go"],
      projects: [{ name: "TraceCheck", summary: "a TypeScript tool for replaying API requests and comparing browser test runs" }],
      preferences: { stages: [], cities: ["Noida", "Delhi"], remoteOk: true },
    },
    relevant: ["testmu", "hoppscotch", "hasura", "signoz", "appsmith", "composio"],
  },
];

const date = new Date("2026-12-07T12:00:00+05:30");
const baseUrl = process.argv[2];

function topCompanies(rows: Ranked[]) {
  return groupFounders(rows).slice(0, 5).map(([row]) => row);
}

async function measure(profile: UserProfile, rows: Ranked[], relevant: string[]) {
  let flags = 0;
  let elapsedMs = 0;
  let timeToCandidateMs: number | null = null;
  let firstCandidate: string | null = null;
  let relevantCount = 0;
  for (const row of rows) {
    const { person, company, common } = row;
    const pack = buildPack(profile, person, company, facts);
    const hook = common.signals.find(s => s.kind !== "city") ?? null;
    const started = performance.now();
    let body: string;
    if (baseUrl) {
      const response = await fetch(new URL("/api/draft", baseUrl), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ personId: person.id, profile, hook: hook?.label ?? null, ask: "internship" }),
      });
      if (!response.ok) throw new Error(`Draft request failed for ${person.id} (${response.status})`);
      const draft = await response.json();
      if (draft.source !== "template") throw new Error("Run the benchmark on a server with Ollama disabled.");
      body = draft.body;
    } else {
      body = templateDraft({ user: profile, person, company, hook, ask: "internship", pack, kind: "first" }).body;
    }
    const checked = checkBody(body, pack, [profile.name, profile.name.split(" ")[0], person.name, person.name.split(" ")[0]]);
    const flagged = checked.filter(sentence => sentence.badNumbers.length || (sentence.needsCitation && !sentence.factIds.length)).length;
    const cited = new Set(checked.flatMap(sentence => sentence.factIds));
    const product = pack.some(fact => fact.kind === "product" && cited.has(fact.id));
    const project = [...cited].some(id => id.startsWith("u:project:"));
    flags += flagged;
    elapsedMs += performance.now() - started;
    const fits = relevant.includes(company.id);
    if (fits) relevantCount++;
    if (timeToCandidateMs === null && fits && !flagged && product && project && (body.match(/\?/g) ?? []).length === 1) {
      timeToCandidateMs = Math.round(elapsedMs * 10) / 10;
      firstCandidate = company.name;
    }
  }
  return { relevantCount, flags, timeToCandidateMs, firstCandidate, companies: rows.map(row => row.company.id) };
}

if (baseUrl) {
  // Compile the draft route once before measuring warm requests.
  const warm = await fetch(new URL("/api/draft", baseUrl), { method: "POST", body: "{}" });
  if (warm.status !== 400) throw new Error(`Unexpected response from the draft route (${warm.status})`);
}

const results = [];
for (const { label, profile, relevant } of profiles) {
  const ranked = rankFounders(profile, people, companies, facts, contacts, new Set(), date);
  const byFit = ranked.toSorted((a, b) => b.fit.score - a.fit.score || a.company.id.localeCompare(b.company.id) || a.person.id.localeCompare(b.person.id));
  results.push({
    label, sharedFounders: ranked.filter(hasSharedGround).length, labels: relevant.length,
    blended: await measure(profile, topCompanies(ranked), relevant),
    fitOnly: await measure(profile, topCompanies(byFit), relevant),
    released: await measure(profile, topCompanies(rankForDiscovery(ranked)), relevant),
  });
}

console.log(JSON.stringify({ timed: baseUrl ? "Warm template HTTP flow" : "In-process template", results }, null, 2));
