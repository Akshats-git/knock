import "server-only";
import { createHash, randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { link, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

/**
 * Local accounts, zero setup. Each address has its own record under data/private.
 * Passwords are hashed with scrypt and a per-user salt. A hosted version would move this to Postgres.
 */
const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const PRIVATE = path.join(process.cwd(), "data", "private");
const DIRECTORY = path.join(PRIVATE, "accounts");
export const DEMO_EMAIL = "demo@knock.local";

export interface Account { id: string; name: string; email: string; salt: string; hash: string; createdAt: string }

function accountFile(email: string) {
  return path.join(DIRECTORY, createHash("sha256").update(email).digest("hex") + ".json");
}

async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function findAccount(email: string) {
  const account = await readJson<Account>(accountFile(email));
  if (account) return account;
  const legacy = await readJson<Account[]>(path.join(PRIVATE, "accounts.json"));
  return legacy?.find(a => a.email === email) ?? null;
}

const hashOf = async (pw: string, salt: Buffer) => (await scrypt(pw, salt, 64)).toString("hex");

export async function createAccount(name: string, email: string, password: string): Promise<Account | "exists"> {
  const addr = email.trim().toLowerCase();
  if (await findAccount(addr)) return "exists";
  const salt = randomBytes(16);
  const acct: Account = { id: randomUUID(), name: name.trim(), email: addr, salt: salt.toString("hex"), hash: await hashOf(password, salt), createdAt: new Date().toISOString() };
  await mkdir(DIRECTORY, { recursive: true });
  const tmp = path.join(DIRECTORY, acct.id + ".tmp");
  try {
    await writeFile(tmp, JSON.stringify(acct), { mode: 0o600, flag: "wx" });
    // Publish a complete record only if no other registration claimed this address.
    await link(tmp, accountFile(addr));
    return acct;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return "exists";
    throw error;
  } finally {
    await unlink(tmp).catch((e: NodeJS.ErrnoException) => { if (e.code !== "ENOENT") throw e; });
  }
}

export async function checkPassword(email: string, password: string): Promise<Account | null> {
  const acct = await findAccount(email.trim().toLowerCase());
  // Hash even when the account is missing, so response time does not reveal which emails exist.
  const salt = acct ? Buffer.from(acct.salt, "hex") : randomBytes(16);
  const got = Buffer.from(await hashOf(password, salt), "hex");
  if (!acct) return null;
  const want = Buffer.from(acct.hash, "hex");
  return got.length === want.length && timingSafeEqual(got, want) ? acct : null;
}

/** The shared demo account reviewers can use without making one. */
export async function demoAccount(): Promise<Account> {
  const made = await createAccount("Demo student", DEMO_EMAIL, randomBytes(24).toString("hex"));
  if (made !== "exists") return made;
  const account = await findAccount(DEMO_EMAIL);
  if (!account) throw new Error("Demo account could not be loaded.");
  return account;
}
