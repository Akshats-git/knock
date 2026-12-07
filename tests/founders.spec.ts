import { expect, test } from "@playwright/test";
import { startConfirmed } from "./helpers";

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
  await startConfirmed(page);
  await page.getByRole("textbox", { name: "Search founders or companies" }).fill("Spyne");
  await page.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByRole("combobox", { name: "Email" }).selectOption("unchecked");

  const founder = page.getByRole("button").filter({ hasText: "Sanjay Varnwal" }).first();
  await expect(founder).toContainText("Unchecked");
  await founder.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("The founder is in the shortlist. Their work email has yet to be checked.")).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Open the hiring page" })).toHaveAttribute("href", "https://careers.spyne.ai/jobs/product-builder-intern-fb5a83");
  await dialog.getByRole("link", { name: "Draft email" }).click();
  await expect(page).toHaveURL(/\/app\/draft\/sanjay-varnwal$/);
  await expect(page.getByTitle("The founder is in the shortlist. Their work email has yet to be checked.", { exact: true })).toHaveText("Unchecked");
});
