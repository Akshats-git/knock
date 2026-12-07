import { expect, test } from "@playwright/test";
import { signUp, startConfirmed } from "./helpers";

test.use({ baseURL: process.env.KNOCK_TEST_URL || "http://localhost:3000", viewport: { width: 820, height: 900 } });

test("keeps city and search filters through reload and restores keyboard focus from a founder", async ({ page }) => {
  await startConfirmed(page);
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByRole("combobox", { name: "City" }).selectOption("Delhi");
  const founder = page.getByRole("button").filter({ hasText: "Atlan" }).first();
  await founder.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Shortlist" }).click();
  await page.keyboard.press("Escape");
  await expect(founder).toBeFocused();
  await expect(founder).toContainText("Shortlisted");
  await page.getByRole("textbox", { name: "Search founders or companies" }).fill("no such founder");
  await page.reload();
  await expect(page.getByText("No founders match this search and these filters.")).toBeVisible();
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await expect(page.getByRole("textbox", { name: "Search founders or companies" })).toHaveValue("");
  await expect(page.getByRole("button").filter({ hasText: "SigNoz" }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("lists a sourced founder with an unchecked email and links to the company's internship", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00+05:30"));
  await startConfirmed(page);
  await page.getByRole("textbox", { name: "Search founders or companies" }).fill("Spyne");
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByRole("combobox", { name: "Email" }).selectOption("unchecked");

  await page.getByText("1 more at Spyne", { exact: true }).click();
  const founder = page.getByRole("button").filter({ hasText: "Sanjay Varnwal" });
  await expect(founder).toContainText("Unchecked");
  await founder.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("The founder is in the shortlist. Their work email has yet to be checked.")).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Open the hiring page" })).toHaveAttribute("href", "https://careers.spyne.ai/jobs/product-builder-intern-fb5a83");
  await dialog.getByRole("link", { name: "Draft email" }).click();
  await expect(page).toHaveURL(/\/app\/draft\/sanjay-varnwal$/);
  await expect(page.getByTitle("The founder is in the shortlist. Their work email has yet to be checked.", { exact: true })).toHaveText("Unchecked");
});

test("walks a fresh account through the sample profile, a cited draft and the send preview", async ({ page }) => {
  await signUp(page);
  await page.route("**/api/session", route => route.fulfill({ json: { smtp: false, email: null, llm: { ready: false } } }));
  await page.goto("/app/background");
  await page.getByRole("button", { name: "Use Riya’s sample profile" }).click();
  await page.getByRole("button", { name: "Confirm and rank" }).click();

  const best = page.getByRole("region", { name: "Best matches" });
  await expect(best.getByRole("button").filter({ hasText: "Ankit Nayan" })).toHaveCount(0);
  await best.getByText("1 more at SigNoz", { exact: true }).click();
  await expect(best.getByRole("button").filter({ hasText: "Ankit Nayan" })).toBeVisible();
  await best.getByRole("button").filter({ hasText: "Pranay Prateek" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Draft email" }).click();

  await expect(page.getByRole("heading", { name: "Pranay Prateek" })).toBeVisible();
  await expect(page.getByText(/I read that SigNoz brings traces, metrics and logs/)).toBeVisible();
  await page.getByRole("button", { name: "Preview test email" }).click();
  await expect(page.getByRole("dialog", { name: "Test send preview" })).toBeVisible();
});

test("uses the same project and product evidence when the student has no shared background", async ({ page }) => {
  await signUp(page);
  await page.goto("/app/background");
  await page.getByRole("button", { name: "Use Ayaan’s sample profile" }).click();
  await page.getByRole("button", { name: "Confirm and rank" }).click();
  await page.getByRole("button").filter({ hasText: "Asad Khan" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Project fit", { exact: true })).toBeVisible();
  await expect(dialog.getByText(/TraceCheck · a TypeScript tool/)).toBeVisible();
  await expect(dialog.getByRole("link", { name: "testmuai.com", exact: true }).first())
    .toHaveAttribute("href", "https://www.testmuai.com/playwright-testing/");
  await dialog.getByRole("link", { name: "Draft email" }).click();
  await expect(page.getByText(/Recently I built TraceCheck/)).toBeVisible();
  await expect(page.getByText(/I read that TestMu AI .*runs Playwright tests in parallel across cloud browsers/)).toBeVisible();
});
