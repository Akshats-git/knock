// Walks the main flow and screenshots it at desktop and mobile widths.
// Usage: node scripts/shots.mjs <baseUrl> <outDir> [draft]
import { chromium } from "@playwright/test";
const [base = "http://localhost:3100", out = "shots", extra = ""] = process.argv.slice(2);
const browser = await chromium.launch();
const errors = [];
for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${name}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
  const shot = (s, fullPage = false) => page.screenshot({ path: `${out}/${name}-${s}.png`, fullPage });

  // Landing: the hero letter animation at its start, middle and end, then the full page.
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(300);
  await shot("landing-0");
  await page.waitForTimeout(1500);
  await shot("landing-1");
  await page.waitForTimeout(3500);
  await shot("landing-2");
  await shot("landing-full", true);

  await page.goto(base + "/method", { waitUntil: "networkidle" });
  await shot("method");

  // Sign up with a fresh account.
  await page.goto(base + "/sign-up", { waitUntil: "networkidle" });
  await shot("sign-up");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForTimeout(300);
  await shot("sign-up-error");
  await page.getByLabel("Name").fill("Test Student");
  await page.getByLabel("Email").fill(`shots-${name}-${Date.now()}@example.com`);
  await page.locator("input[name=password]").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/app/background");
  await page.waitForTimeout(500);
  await shot("background-empty");

  await page.getByRole("button", { name: "Riya, IIT Madras" }).click();
  await page.waitForTimeout(300);
  await shot("background");
  await page.getByRole("button", { name: "Confirm and rank founders" }).click();
  await page.waitForURL("**/app/founders");
  await page.waitForTimeout(500);
  await shot("founders");
  const first = name === "desktop" ? page.locator("tbody tr").first() : page.locator("main ul li button").first();
  await first.click();
  await page.waitForTimeout(600);
  await shot("drawer");

  if (extra.includes("draft")) {
    await page.getByRole("link", { name: "Draft email" }).click();
    await page.waitForURL("**/app/draft/**");
    await page.getByText(/Every claim has a source|uncited sentence/).first().waitFor({ timeout: 180000 });
    await page.waitForTimeout(600);
    await shot("draft");
    await page.getByRole("button", { name: "Mark as sent" }).click().catch(() => {});
  } else {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
    await first.click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: "Shortlist" }).click();
  }

  await page.goto(base + "/app/pipeline", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await shot("pipeline");
  await page.goto(base + "/app/data", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await shot("data");
  await ctx.close();
}
await browser.close();
console.log(errors.length ? errors.join("\n") : "No console errors");
