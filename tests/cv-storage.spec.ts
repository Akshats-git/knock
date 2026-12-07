import { expect, test } from "@playwright/test";
import { saveBackground, signUp } from "./helpers";

test("a pending replacement leaves the selected CV available until the background changes", async ({ page }) => {
  await signUp(page);
  await saveBackground(page);
  const { state } = await (await page.request.get("/api/state")).json();
  const { accountId } = await (await page.request.get("/api/session")).json();
  const headers = { "X-Knock-Account": accountId };
  async function upload(id: string) {
    const file = { name: `${id}.pdf`, mimeType: "application/pdf", buffer: Buffer.from(`%PDF-${id}`) };
    expect((await page.request.put("/api/state/cv", { headers, multipart: { cv: file, id } })).ok()).toBe(true);
    return file;
  }
  const selected = await upload("selected");
  expect((await page.request.put("/api/state", { data: { ...state, cvId: "selected", savedAt: new Date().toISOString() } })).ok()).toBe(true);
  const replacement = await upload("replacement");
  const first = await page.request.get("/api/state/cv?id=selected", { headers });
  expect(first.headers()["x-cv-name"]).toBe(selected.name);
  expect(await first.body()).toEqual(selected.buffer);
  expect((await page.request.put("/api/state", { data: { ...state, cvId: "replacement", savedAt: new Date().toISOString() } })).ok()).toBe(true);
  expect((await page.request.get("/api/state/cv?id=selected")).status()).toBe(404);
  expect(await (await page.request.get("/api/state/cv?id=replacement")).body()).toEqual(replacement.buffer);
  await signUp(page, "Another student");
  expect((await page.request.delete("/api/state/cv", { headers })).status()).toBe(401);
});
