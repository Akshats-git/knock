import { expect, test } from "@playwright/test";
import { startConfirmed } from "./helpers";

test.use({ baseURL: process.env.KNOCK_TEST_URL || "http://localhost:3000" });

test("a second tab sees background edits, and signing out in one tab signs out the other", async ({ page, context }) => {
  const profile = await startConfirmed(page);
  const second = await context.newPage();
  await second.goto("/app/background");
  await second.getByRole("textbox", { name: "One line about you" }).fill("Edited in the second tab");
  await page.goto("/app/background");
  await expect(page.getByRole("textbox", { name: "One line about you" })).toHaveValue("Edited in the second tab");
  await expect(page.getByRole("button", { name: "Confirm and rank" })).toHaveCount(0);
  await second.getByRole("button", { name: `Account menu for ${profile.name}` }).click();
  await second.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in\?next=/);
});
