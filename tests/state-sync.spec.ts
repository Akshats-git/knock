import { expect, test } from "@playwright/test";
import { saveBackground, signUp } from "./helpers";

test("a browser with storage disabled can restore and edit its server copy", async ({ page }) => {
  await signUp(page);
  const profile = await saveBackground(page);
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", {
    get() { throw new DOMException("Storage disabled", "SecurityError"); },
  }));
  await page.goto("/app/background");
  await expect(page.getByRole("textbox", { name: "Your name" })).toHaveValue(profile.name);
  const headline = page.getByRole("textbox", { name: "One line about you" });
  await headline.fill("Saved from private browsing");
  await page.getByRole("button", { name: "Confirm and rank" }).click();
  await expect.poll(async () => (await (await page.request.get("/api/state")).json()).state.confirmed).toBe(true);
  await page.reload();
  await expect(page.getByText(/ranked for you/)).toBeVisible();
  await page.goto("/app/background");
  await expect(headline).toHaveValue("Saved from private browsing");
});

test("a failed first load can be retried without replacing saved work", async ({ page }) => {
  await signUp(page);
  const profile = await saveBackground(page);
  await page.route("**/api/state", route => route.fulfill({ status: 503 }));
  await page.goto("/app/background");
  const retry = page.getByRole("button", { name: "Retry loading saved work" });
  await expect(retry).toBeVisible();
  await page.unroute("**/api/state");
  await retry.click();
  await expect(page.getByRole("textbox", { name: "Your name" })).toHaveValue(profile.name);
});

test("a delayed save or an old account tab cannot replace newer work", async ({ page }) => {
  await signUp(page);
  await saveBackground(page);
  const { accountId } = await (await page.request.get("/api/session")).json();
  const { state } = await (await page.request.get("/api/state")).json();
  const headers = { "X-Knock-Account": accountId };
  const stale = { ...state, profile: { ...state.profile, name: "Old copy" }, savedAt: "2000-01-01T00:00:00.000Z" };
  expect((await page.request.put("/api/state", { headers, data: stale })).status()).toBe(409);
  expect((await (await page.request.get("/api/state")).json()).state).toEqual(state);
  await signUp(page, "New account");
  expect((await page.request.put("/api/state", { headers, data: state })).status()).toBe(401);
  expect((await (await page.request.get("/api/state")).json()).state).toBeNull();
});

test("sign-out waits for the last edit to reach the account", async ({ page }) => {
  const { name, email } = await signUp(page);
  await page.goto("/app/background");
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/api/state", async route => {
    if (route.request().method() === "PUT") await held;
    await route.continue();
  });
  const headline = page.getByRole("textbox", { name: "One line about you" });
  await headline.fill("Last edit before leaving");
  await page.getByRole("button", { name: `Account menu for ${name}` }).click();
  await page.getByRole("menuitem", { name: "Sign out" }).click();
  await expect(page.getByRole("menuitem", { name: /Signing out/ })).toBeVisible();
  release();
  await expect(page).toHaveURL(/\/$/);
  expect((await page.request.post("/api/auth/sign-in", { data: { email, password: "correct-horse-battery" } })).ok()).toBe(true);
  expect((await (await page.request.get("/api/state")).json()).state.profile.headline).toBe("Last edit before leaving");
});
