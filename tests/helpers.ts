import type { Page } from "@playwright/test";
import { SAMPLE_PROFILES } from "../src/data/sample-profiles";

/** Creates a fresh account for this test and signs the page in. */
export async function signUp(page: Page, name = "Test Student") {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;
  const res = await page.request.post("/api/auth/sign-up", { data: { name, email, password: "correct-horse-battery" } });
  if (!res.ok()) throw new Error(`sign-up failed: ${res.status()} ${await res.text()}`);
  return { name, email };
}

/** Saves a known background for the signed-in account, as if it had been read from a CV. */
export async function saveBackground(page: Page, who: keyof typeof SAMPLE_PROFILES = "riya") {
  const profile = SAMPLE_PROFILES[who];
  const state = {
    profile, profileSource: "manual", confirmed: false, drafts: {}, pipeline: {}, dismissed: [],
    cvName: null, cvId: null, profileRevision: `e2e-${who}`, savedAt: new Date().toISOString(),
  };
  const res = await page.request.put("/api/state", { data: JSON.stringify(state), headers: { "Content-Type": "application/json" } });
  if (!res.ok()) throw new Error(`saving the background failed: ${res.status()}`);
  return profile;
}

/** Fresh account with the given background, confirmed, landing on the founders page. */
export async function startConfirmed(page: Page, who: keyof typeof SAMPLE_PROFILES = "riya") {
  const profile = SAMPLE_PROFILES[who];
  await signUp(page, profile.name);
  await saveBackground(page, who);
  await page.goto("/app/background");
  await page.getByRole("button", { name: "Confirm and rank" }).click();
  await page.waitForURL("**/app/founders");
  return profile;
}
