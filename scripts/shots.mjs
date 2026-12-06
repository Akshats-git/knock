// Walks the main flow and screenshots it. Usage: node scripts/shots.mjs <baseUrl> <outDir> [steps]
import { chromium } from "@playwright/test";
const [base = "http://localhost:3100", out = "shots", only = "all"] = process.argv.slice(2);
const browser = await chromium.launch();
const errors = [];
for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport });
  page.on("console", (m) => m.type() === "error" && errors.push(`${name}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  const shot = (s) => page.screenshot({ path: `${out}/${name}-${s}.png`, fullPage: false });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await shot("landing");
  await page.goto(base + "/app/background?sample=riya", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await shot("background");
  await page.getByRole("button", { name: "Confirm and rank founders" }).click();
  await page.waitForURL("**/app/founders");
  await page.waitForTimeout(400);
  await shot("founders");
  const first = name === "desktop" ? page.locator("tbody tr").first() : page.locator("main ul li button").first();
  await first.click();
  await page.waitForTimeout(500);
  await shot("drawer");
  if (only !== "all" && only.includes("draft")) {
    await page.getByRole("button", { name: "Draft email" }).click();
    await page.waitForURL("**/app/draft/**");
    await page.getByText(/Written (by|from)/).waitFor({ timeout: 120000 });
    await page.waitForTimeout(600);
    await shot("draft");
  }
  if (only.includes("pipeline")) {
    await page.goto(base + "/app/pipeline", { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await shot("pipeline");
  }
  if (only.includes("data")) {
    await page.goto(base + "/app/data", { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await shot("data");
  }
  await page.close();
}
await browser.close();
console.log(errors.length ? "Console errors:\n" + errors.join("\n") : "No console errors");
