// Writes each founder with the pages already cited for them or their company,
// as input for pipeline/founder_pages.py.
import { mkdirSync, writeFileSync } from "node:fs";
import { companies, facts, people } from "../src/data/seed";

mkdirSync("pipeline/out-pages", { recursive: true });
const rows = people.map((p) => {
  const c = companies.find((x) => x.id === p.companyId)!;
  const sources = [...new Set(facts.filter((f) => f.entity === `person:${p.id}` || f.entity === `company:${c.id}`).map((f) => f.sourceUrl))];
  return { personId: p.id, name: p.name, companyId: c.id, domain: c.domain, sources };
});
writeFileSync("pipeline/out-pages/founders.json", JSON.stringify(rows, null, 2) + "\n");
console.log(`wrote ${rows.length} founders`);
