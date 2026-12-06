import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.KNOCK_TEST_URL || "http://localhost:3000", viewport: { width: 820, height: 900 } });

test("keeps city and search filters through reload and restores keyboard focus from a founder", async ({ page }) => {
  await page.request.post("/api/auth/demo");
  await page.goto("/app/background?sample=riya");
  await page.getByRole("button", { name: "Confirm and rank founders" }).click();
  await page.waitForURL("**/app/founders");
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
