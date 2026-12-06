import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

let dir: string;
let accounts: typeof import("./accounts");

beforeAll(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "knock-accounts-"));
  const cwd = vi.spyOn(process, "cwd").mockReturnValue(dir);
  try {
    accounts = await import("./accounts");
  } finally {
    cwd.mockRestore();
  }
});

afterAll(async () => { await rm(dir, { recursive: true, force: true }); });

it("keeps concurrent registrations and reserves an address exactly once", async () => {
  const emails = ["student@example.test", "STUDENT@example.test", "other@example.test"];
  const results = await Promise.all(emails.map(email => accounts.createAccount("Student", email, "password1")));
  expect(results.filter(result => result === "exists")).toHaveLength(1);
  for (const email of emails) expect(await accounts.checkPassword(email, "password1")).toBeTruthy();
  const files = await readdir(path.join(dir, "data/private/accounts"));
  expect(files).toHaveLength(2);
});

it("accepts existing accounts and preserves their original IDs", async () => {
  const privateDir = path.join(dir, "data/private");
  await mkdir(privateDir, { recursive: true });
  const record = await accounts.createAccount("Original", "original@example.test", "password2");
  if (record === "exists") throw new Error("Expected a fresh account");
  const legacy = { ...record, email: "legacy@example.test" };
  const file = path.join(privateDir, "accounts.json");
  await writeFile(file, JSON.stringify([legacy]));
  expect((await accounts.checkPassword(legacy.email, "password2"))?.id).toBe(legacy.id);
  expect(await accounts.createAccount("Duplicate", legacy.email, "password3")).toBe("exists");
  expect(JSON.parse(await readFile(file, "utf8"))).toEqual([legacy]);
});
