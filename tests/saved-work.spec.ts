import { expect, test } from "@playwright/test";
import { signUp, startConfirmed } from "./helpers";

test.use({ baseURL: process.env.KNOCK_TEST_URL || "http://localhost:3000" });

test("imported project lines are visible, editable and saved across reloads", async ({ page }) => {
  const original = "Built a dashboard for inspecting traces.\nReduced query time by 32%.\nProcessed 4,200 events per minute.";
  await page.route("**/api/parse-cv", route => route.fulfill({ json: {
    profile: { projects: [{ name: "Trace Lens", summary: original }] },
  } }));
  await signUp(page);
  await page.goto("/app/background");
  await page.locator("input[type=file]").setInputFiles({ name: "CV.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-test") });
  const details = page.getByRole("textbox", { name: "Project details" });
  await expect(details).toHaveValue(original);
  const edited = `${original}\nAdded offline support.`;
  await details.fill(edited);
  await expect.poll(async () => (await (await page.request.get("/api/state")).json()).state?.profile.projects[0]?.summary).toBe(edited);
  await page.reload();
  await expect(details).toHaveValue(edited);
});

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
  await expect(page.getByRole("button", { name: "Confirm and rank" })).toHaveCount(0);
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

test("removing a required background detail pauses ranking until it is confirmed again", async ({ page }) => {
  await startConfirmed(page);
  await page.goto("/app/background");
  await page.getByRole("button", { name: "Remove IIT Madras" }).click();
  await page.getByRole("button", { name: "Remove BrowserStack" }).click();
  await expect(page.getByRole("button", { name: "Confirm and rank" })).toBeDisabled();
  await page.goto("/app/founders");
  await page.getByRole("link", { name: "Add your background" }).click();
  await page.getByRole("textbox", { name: "Add IIT Madras" }).fill("New college");
  await page.getByRole("textbox", { name: "Add IIT Madras" }).press("Enter");
  await page.getByRole("button", { name: "Confirm and rank" }).click();
  await expect(page.getByText(/ranked for you/)).toBeVisible();
});

test("changing the sender while the first batch draft is pending discards that batch", async ({ page }) => {
  await startConfirmed(page);
  let finish!: () => void;
  const waiting = new Promise<void>(resolve => { finish = resolve; });
  await page.route("**/api/draft", async route => {
    await waiting;
    await route.fulfill({ json: { subject: "Old sender", body: "Old sender's draft.", claims: [], factIds: [], source: "template" } }).catch(() => {});
  });
  const requested = page.waitForRequest(r => r.url().endsWith("/api/draft"));
  await page.getByRole("button", { name: /Draft the top/ }).click();
  await requested;
  await page.getByRole("link", { name: "Background", exact: true }).first().click();
  await page.getByRole("textbox", { name: "Your name" }).fill("Another Student");
  finish();
  await page.getByRole("button", { name: "Confirm and rank" }).click();
  await expect(page.getByRole("button", { name: /Draft the top/ })).toBeEnabled();
  await expect.poll(async () => {
    const { state } = await (await page.request.get("/api/state")).json();
    return [state.profile.name, Object.keys(state.drafts).length];
  }).toEqual(["Another Student", 0]);
});

test("a city alone does not count as shared ground on either side of confirmation", async ({ page }) => {
  await signUp(page);
  await page.goto("/app/background");
  await page.getByRole("textbox", { name: "Current city" }).fill("Bengaluru");
  const college = page.getByRole("textbox", { name: "Add IIT Madras" });
  await college.fill("Review College");
  await college.press("Enter");
  await page.getByRole("button", { name: "Devtools", exact: true }).click();
  const count = page.getByText("founders share ground with you", { exact: true }).locator("..");
  await expect(count).toHaveText(/^0\s/);
  await page.getByRole("button", { name: "Confirm and rank" }).click();
  await expect(page.getByText(/ranked for you, 0 with shared ground/)).toBeVisible();
});

test("typing while a CV is being read keeps the manual correction", async ({ page }) => {
  await startConfirmed(page);
  await page.goto("/app/background");
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/parse-cv", async route => {
    await held;
    await route.fulfill({ json: { profile: { headline: "Stale import" } } }).catch(() => {});
  });
  await page.locator("input[type=file]").setInputFiles({ name: "pending.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-pending") });
  await expect(page.getByText("Reading your CV…", { exact: true }).first()).toBeVisible();
  const headline = page.getByRole("textbox", { name: "One line about you" });
  await headline.fill("Keep this correction");
  release();
  await expect.poll(async () => {
    const { state } = await (await page.request.get("/api/state")).json();
    return { headline: state.profile.headline, confirmed: state.confirmed };
  }).toEqual({ headline: "Keep this correction", confirmed: true });
  await page.reload();
  await expect(headline).toHaveValue("Keep this correction");
  await expect(page.getByText("pending.pdf")).toHaveCount(0);
});
