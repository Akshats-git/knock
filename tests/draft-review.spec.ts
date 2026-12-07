import { expect, test } from "@playwright/test";
import { startConfirmed } from "./helpers";

test.use({ baseURL: process.env.KNOCK_TEST_URL || "http://localhost:3000" });

test("the CV attachment sits above the aligned draft actions", async ({ page }) => {
  await page.route("**/api/parse-cv", route => route.fulfill({ json: { profile: {} } }));
  await page.route("**/api/draft", route => route.fulfill({ json: {
    subject: "Test subject", body: "Test letter.", factIds: [], claims: [], source: "template",
  } }));
  await startConfirmed(page);
  await page.goto("/app/background");
  await page.locator("input[type=file]").setInputFiles({ name: "MyResume.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-test") });
  await expect(page.getByText("Your CV is in")).toBeVisible();
  await page.getByRole("button", { name: "Confirm and rank" }).click();
  await page.waitForURL("**/app/founders");
  await page.goto("/app/draft/pranay-prateek");

  const attach = page.getByRole("checkbox", { name: "Attach MyResume.pdf" });
  const send = page.getByRole("button", { name: /^(Send test to me|Preview test email)$/ });
  const edit = page.getByRole("button", { name: "Edit", exact: true });
  const gmail = page.getByRole("link", { name: "Open in Gmail" });
  await attach.check();
  await expect(send).toBeEnabled();

  for (const width of [1280, 480]) {
    await page.setViewportSize({ width, height: 812 });
    const [attachment, sendButton, editButton, gmailButton] = await Promise.all([attach, send, edit, gmail].map(control => control.boundingBox()));
    expect(attachment!.y + attachment!.height).toBeLessThan(sendButton!.y);
    expect(editButton!.y).toBeCloseTo(sendButton!.y, 0);
    expect(gmailButton!.y).toBeCloseTo(sendButton!.y, 0);
  }
});

test("a rewrite preserves edits until accepted and restores the saved controls on each tab", async ({ page }) => {
  let sequence = 0;
  await page.route("**/api/draft", async route => {
    const { kind, selected } = route.request().postDataJSON();
    await route.fulfill({ json: {
      subject: "Original subject", body: `Generated ${kind} draft ${++sequence}.`,
      factIds: selected, claims: [], source: "template",
    } });
  });
  await startConfirmed(page);
  await page.goto("/app/draft/pranay-prateek");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Edit").click();
  const body = page.getByRole("textbox", { name: "Email body" });
  await body.fill("A line I wrote by hand.");
  await button("Done editing").click();
  await expect(body).toHaveCount(0);
  await button("What I built").click();
  await button("Rewrite draft").click();
  const candidate = page.getByRole("region", { name: "Review rewrite" });
  await expect(candidate).toBeVisible();
  await button("Keep my edits").click();
  await expect(page.getByText("A line I wrote by hand.", { exact: true })).toBeVisible();
  await button("Rewrite draft").click();
  await button("Use rewrite").click();
  await expect(candidate).toHaveCount(0);
  await page.getByRole("tab", { name: "Day 4 follow-up" }).click();
  await button("Edit").waitFor();
  await page.getByRole("tab", { name: "First email" }).click();
  await expect(button("What I built")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("A line I wrote by hand.", { exact: true })).toHaveCount(0);
});

test("opens a reminder in its follow-up tab and advances it after marking it sent", async ({ page }) => {
  await page.route("**/api/draft", route => route.fulfill({ json: {
    subject: "A follow-up", body: "Checking in.", factIds: [], claims: [], source: "template",
  } }));
  await startConfirmed(page);
  await page.goto("/app/draft/pranay-prateek");
  await expect(page.getByRole("link", { name: "Open in Gmail" })).toBeVisible();
  await page.getByRole("link", { name: /^Pipeline/ }).click();

  const drafted = page.getByRole("region", { name: "Drafted", exact: true });
  const sent = page.getByRole("region", { name: "Sent", exact: true });
  const card = drafted.getByRole("article", { name: "Pranay Prateek" });
  await expect(card).toBeVisible();
  await expect(card.getByRole("combobox")).toHaveCount(0);
  await card.dragTo(sent, { sourcePosition: { x: 12, y: 12 } });
  await expect(sent.getByRole("article", { name: "Pranay Prateek" })).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("link", { name: "Day 4 follow-up in 4 days" }).click();
  await expect(page.getByRole("tab", { name: /Day 4/ })).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Mark follow-up as sent" }).click();
  await expect(page.getByRole("tab", { name: /Day 4/ })).toHaveAccessibleName("Day 4 follow-up");
  await page.getByRole("link", { name: "Pipeline", exact: true }).click();
  await expect(page.getByRole("link", { name: "Day 9 follow-up in 9 days" })).toBeVisible();
  await page.getByRole("button", { name: "Move Pranay Prateek" }).press("Enter");
  await page.getByRole("dialog", { name: "Move Pranay Prateek" }).getByRole("button", { name: "Replied", exact: true }).click();
  await expect(page.getByRole("region", { name: "Replied" }).getByRole("article", { name: "Pranay Prateek" })).toBeFocused();
  await page.getByRole("link", { name: /Open draft for/ }).click();
  await expect(page.getByRole("tab", { name: /Day 9/ })).toHaveAccessibleName("Day 9 follow-up");
});

test.describe("touch pipeline", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });

  test("moves a card by tapping its destination", async ({ page }) => {
    await startConfirmed(page);
    await page.getByRole("region", { name: "Best matches" }).getByRole("button").filter({ hasText: "Pranay Prateek" }).tap();
    await page.getByRole("dialog").getByRole("button", { name: "Shortlist" }).tap();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).tap();
    await page.getByRole("link", { name: "Pipeline", exact: true }).tap();

    await page.getByRole("button", { name: "Move Pranay Prateek" }).tap();
    await page.getByRole("dialog", { name: "Move Pranay Prateek" }).getByRole("button", { name: "Closed", exact: true }).tap();
    const card = page.getByRole("region", { name: "Closed" }).getByRole("article", { name: "Pranay Prateek" });
    await expect(card).toBeVisible();
    await page.reload();
    await expect(card).toBeVisible();
  });
});

test("editing the first subject updates prepared replies and keeps a custom follow-up subject", async ({ page }) => {
  await page.route("**/api/draft", route => route.fulfill({ json: {
    subject: "Original subject", body: "Test letter.", factIds: [], claims: [], source: "template",
  } }));
  await startConfirmed(page);
  await page.goto("/app/draft/pranay-prateek");
  const subject = page.getByLabel("Subject", { exact: true });
  await page.getByRole("tab", { name: "Day 4 follow-up" }).click();
  await expect(subject).toHaveValue("Re: Original subject");
  await page.getByRole("tab", { name: "Day 9 follow-up" }).click();
  await expect(subject).toHaveValue("Re: Original subject");
  await subject.fill("My own final subject");
  await page.getByRole("tab", { name: "First email" }).click();
  await subject.fill("A corrected subject");
  await page.getByRole("tab", { name: "Day 4 follow-up" }).click();
  await expect(subject).toHaveValue("Re: A corrected subject");
  await page.getByRole("tab", { name: "Day 9 follow-up" }).click();
  await expect(subject).toHaveValue("My own final subject");
});
