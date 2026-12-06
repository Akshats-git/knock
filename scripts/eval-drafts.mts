// Generates drafts through the running app and grades them with the same checks the editor uses.
// Usage: npx tsx --tsconfig tsconfig.json scripts/eval-drafts.mts [baseUrl]
import { SAMPLE_PROFILES } from "../src/data/sample-profiles";
import { buildPack, checkBody, coach } from "../src/lib/draft";
import { facts, personById, companyById } from "../src/lib/data";

const base = process.argv[2] ?? "http://localhost:3000";
const cases = [
  ["riya", "pranay-prateek", "IIT Madras", "internship"],
  ["riya", "prateek-sachan", "Ex-BrowserStack", "chat"],
  ["riya", "karan-vaidya", null, "contribution"],
  ["arjun", "nikhil-nandagopal", "Ex-Flipkart", "internship"],
  ["arjun", "abhishek-nayak", "BITS Pilani", "chat"],
] as const;

let llmCount = 0;
for (const [who, pid, hook, ask] of cases) {
  const profile = SAMPLE_PROFILES[who];
  const t0 = Date.now();
  const r = await fetch(`${base}/api/draft`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ profile, personId: pid, hook, ask }) });
  const j = await r.json();
  const ms = Date.now() - t0;
  const p = personById.get(pid)!;
  const c = companyById.get(p.companyId)!;
  const pack = buildPack(profile, p, c, facts);
  const checked = checkBody(j.body, pack, j.claims, [profile.name, p.name, p.name.split(" ")[0], profile.name.split(" ")[0]]);
  const co = coach(j.subject, j.body, checked, hook ? [hook.replace(/^(Ex-|From )/, "")] : []);
  if (j.source === "llm") llmCount++;
  console.log(`\n==== ${who} -> ${p.name} (${c.name}) | ${j.source}${j.model ? ` ${j.model}` : ""} | ${ms} ms | coach ${co.score} | ${co.words} words`);
  console.log(`Subject: ${j.subject}\n${j.body}`);
  const uncited = checked.filter((s) => s.needsCitation && !s.factIds.length);
  if (j.replaced?.length) console.log("  replaced from template:", j.replaced.map((x: { slot: string; reason: string }) => `${x.slot} (${x.reason})`).join(", "));
  if (uncited.length) console.log("  UNCITED:", uncited.map((s) => s.text).join(" | "));
  const failed = co.checks.filter((x) => !x.pass);
  if (failed.length) console.log("  failed:", failed.map((x) => `${x.label} (${x.fix})`).join(" | "));
}
console.log(`\n${llmCount}/${cases.length} written by the model; the rest fell back to the template.`);
