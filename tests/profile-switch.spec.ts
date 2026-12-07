import { expect, test } from "@playwright/test";
import { signUp } from "./helpers";

const base = process.env.KNOCK_TEST_URL || "http://localhost:3000";
const draftPath = "/app/draft/pranay-prateek";

test.use({ baseURL: base, serviceWorkers: "block" });
test("changing the sender requires a new letter and drops the previous attachment", async ({ page, context }) => {
  test.setTimeout(180_000);
  await context.addInitScript(() => Object.defineProperty(window, "indexedDB", {
    get() { throw new DOMException("Storage disabled", "SecurityError"); },
  }));
  const sends: Buffer[] = [];
  await context.route("**/api/session", route => route.fulfill({
    json: { smtp: true, email: "reviewer@example.test", llm: { ready: false } },
  }));
  await context.route("**/api/send", async route => {
    const bytes = route.request().postDataBuffer()!;
    sends.push(bytes);
    await route.fulfill({ json: { ok: true, to: "reviewer@example.test", attached: bytes.includes("filename=") } });
  });

  await signUp(page);
  await page.goto("/app/background");
  const button = (name: string) => page.getByRole("button", { name, exact: true }).filter({ visible: true }).first();
  const confirm = page.getByRole("button", { name: "Confirm and rank" });

  const cvPage = await context.newPage();
  await cvPage.setContent("<h1>Test Student</h1><p>IIT Madras</p><p>I use Python and TypeScript to build developer tools for software engineering teams in Chennai.</p>");
  const pdf = await cvPage.pdf();
  await cvPage.close();
  await page.locator("input[type=file]").setInputFiles({ name: "test-cv.pdf", mimeType: "application/pdf", buffer: pdf });
  await page.getByText("test-cv.pdf", { exact: true }).waitFor();
  await page.getByRole("textbox", { name: "Your name", exact: true }).fill("Test Student");
  const interest = page.getByRole("button", { name: "Devtools", exact: true });
  if (await interest.getAttribute("aria-pressed") !== "true") await interest.click();
  await confirm.click();
  await page.waitForURL("**/app/founders");
  await page.goto(draftPath);
  const attach = page.getByRole("checkbox", { name: "Attach test-cv.pdf" });
  await expect(attach).not.toBeChecked({ timeout: 140_000 });
  await attach.check();
  await button("Send test to me").click();
  await expect.poll(() => sends.length).toBe(1);
  expect(sends[0].includes(pdf)).toBe(true);

  // A different sender: the letters already written are signed with the old name.
  await page.goto("/app/background");
  await page.getByRole("textbox", { name: "Your name", exact: true }).fill("Riya Menon");
  await button("Add a project").click();
  await page.getByRole("textbox", { name: "Project name" }).last().fill("tracelite");
  await page.getByRole("textbox", { name: "Project details" }).last().fill("a tiny OpenTelemetry exporter for Python scripts");
  await confirm.click();
  await page.waitForURL("**/app/founders");
  await page.goto(draftPath);
  await expect(page.getByText("This draft needs a background review.")).toBeVisible();
  await expect(button("Send test to me")).toHaveCount(0);
  await button("Replace with current background").click();
  await button("Edit").click({ timeout: 140_000 });
  const body = await page.getByRole("textbox", { name: "Email body" }).inputValue();
  expect(body).toContain("Riya Menon");
  expect(body.toLowerCase()).toContain("tracelite");
  await page.getByLabel("Subject", { exact: true }).click();
  await expect(attach).toHaveCount(0);
  await button("Send test to me").click();
  await expect.poll(() => sends.length).toBe(2);
  expect(sends[1].includes("filename=")).toBe(false);
});
