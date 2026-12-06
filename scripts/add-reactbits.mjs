// Copies React Bits components (TypeScript + Tailwind variant) from the public registry into src/components/reactbits.
// Usage: node scripts/add-reactbits.mjs SplitText CountUp ...   Then read each file before using it.
import { mkdir, writeFile } from "node:fs/promises";
const names = process.argv.slice(2);
const deps = new Set();
await mkdir("src/components/reactbits", { recursive: true });
for (const n of names) {
  const res = await fetch(`https://reactbits.dev/r/${n}-TS-TW.json`);
  if (!res.ok) throw new Error(`${n}: HTTP ${res.status}`);
  const item = await res.json();
  for (const f of item.files) {
    const file = f.path.split("/").pop();
    await writeFile(`src/components/reactbits/${file}`, f.content);
    console.log("wrote", file);
  }
  (item.dependencies ?? []).forEach((d) => deps.add(d));
}
console.log("dependencies:", [...deps].join(" ") || "none");
