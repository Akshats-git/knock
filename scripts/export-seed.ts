// Writes the seed people + companies as JSON for the Python pipeline.
import { writeFileSync, mkdirSync } from "node:fs";
import { companies, people } from "../src/data/seed";

mkdirSync("pipeline/out", { recursive: true });
const rows = people.map((p) => {
  const c = companies.find((x) => x.id === p.companyId)!;
  return { personId: p.id, name: p.name, companyId: c.id, domain: c.domain };
});
writeFileSync("pipeline/out/founders.json", JSON.stringify(rows, null, 2));
console.log(`wrote ${rows.length} founders`);
