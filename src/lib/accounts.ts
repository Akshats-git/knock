import "server-only";
import { randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

/**
 * Local accounts, zero setup: one JSON file under data/private (gitignored).
 * Passwords are hashed with scrypt and a per-user salt. A hosted version would move this to Postgres.
 */
const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const FILE = path.join(process.cwd(), "data", "private", "accounts.json");

export interface Account { id: string; name: string; email: string; salt: string; hash: string; createdAt: string }

async function load(): Promise<Account[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Account[];
  } catch {
    return [];
  }
}

async function save(list: Account[]) {
  await mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(list, null, 2));
  await rename(tmp, FILE);
}

const hashOf = async (pw: string, salt: Buffer) => (await scrypt(pw, salt, 64)).toString("hex");

export async function createAccount(name: string, email: string, password: string): Promise<Account | "exists"> {
  const list = await load();
  const addr = email.trim().toLowerCase();
  if (list.some((a) => a.email === addr)) return "exists";
  const salt = randomBytes(16);
  const acct: Account = { id: randomUUID(), name: name.trim(), email: addr, salt: salt.toString("hex"), hash: await hashOf(password, salt), createdAt: new Date().toISOString() };
  await save([...list, acct]);
  return acct;
}

export async function checkPassword(email: string, password: string): Promise<Account | null> {
  const acct = (await load()).find((a) => a.email === email.trim().toLowerCase());
  // Hash even when the account is missing, so response time does not reveal which emails exist.
  const salt = acct ? Buffer.from(acct.salt, "hex") : randomBytes(16);
  const got = Buffer.from(await hashOf(password, salt), "hex");
  if (!acct) return null;
  const want = Buffer.from(acct.hash, "hex");
  return got.length === want.length && timingSafeEqual(got, want) ? acct : null;
}

/** The shared demo account reviewers can use without making one. */
export async function demoAccount(): Promise<Account> {
  const email = "demo@knock.local";
  const list = await load();
  const found = list.find((a) => a.email === email);
  if (found) return found;
  const made = await createAccount("Demo student", email, randomBytes(24).toString("hex"));
  return made === "exists" ? (await load()).find((a) => a.email === email)! : made;
}
