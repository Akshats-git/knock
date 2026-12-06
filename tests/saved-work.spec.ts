import { expect, test } from "@playwright/test";
import { startConfirmed } from "./helpers";

test.use({ baseURL: process.env.KNOCK_TEST_URL || "http://localhost:3000" });

test("background and drafts survive a new browser and edits to the background", async ({ page, browser }) => {
  await page.route("**/api/draft", route => route.fulfill({ json: {
    subject: "Saved subject", body: "A saved draft.", factIds: [], claims: [], source: "template",
  } }));
  await startConfirmed(page);
  await page.goto("/app/draft/pranay-prateek");
  await expect(page.getByText("A saved draft.")).toBeVisible();

  // Editing the background keeps the draft and the confirmation.
  await page.goto("/app/background");
  await page.getByRole("textbox", { name: "One line about you" }).fill("A new one-liner");
  await expect(page.getByRole("link", { name: /See founders/ })).toBeVisible();
  await page.goto("/app/draft/pranay-prateek");
  await expect(page.getByText("A saved draft.")).toBeVisible();

  // A fresh browser with the same account cookie and empty storage gets everything back from this machine.
  const other = await browser.newContext({ storageState: { cookies: await page.context().cookies(), origins: [] } });
  const fresh = await other.newPage();
  await fresh.goto(new URL("/app/background", page.url()).toString());
  await expect(fresh.getByRole("textbox", { name: "One line about you" })).toHaveValue("A new one-liner");
  await fresh.goto(new URL("/app/draft/pranay-prateek", page.url()).toString());
  await expect(fresh.getByText("A saved draft.")).toBeVisible();
  await other.close();
});
