import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.KNOCK_TEST_URL || "http://localhost:3000" });

test("a second tab sees profile edits and cannot continue with an old confirmed profile", async ({ page, context }) => {
  await page.request.post("/api/auth/demo");
  await page.goto("/app/background?sample=riya");
  await page.getByRole("button", { name: "Confirm and rank founders" }).click();
  await page.waitForURL("**/app/founders");
  const second = await context.newPage();
  await second.goto("/app/background");
  await second.getByRole("button", { name: "Arjun, BITS Pilani" }).click();
  await expect(page.getByRole("link", { name: "Add your background" })).toBeVisible();
  await second.getByRole("button", { name: "Confirm and rank founders" }).click();
  await expect(page.getByRole("textbox", { name: "Search founders or companies" })).toBeVisible();
  await page.goto("/app/background");
  await expect(page.getByRole("textbox", { name: "Name", exact: true })).toHaveValue("Arjun Rao");
  await second.getByRole("button", { name: "Account menu for Demo student" }).click();
  await second.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in\?next=/);
});
