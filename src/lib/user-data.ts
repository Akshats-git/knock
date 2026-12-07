import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Each account's saved work (background, drafts, pipeline) and its CV, kept on this machine
 * under data/private so it survives reloads, other ports and other browsers. Never committed.
 */
const ROOT = path.join(process.cwd(), "data", "private", "users");
const MAX_STATE = 2 * 1024 * 1024;
export const MAX_CV = 5 * 1024 * 1024;

function dir(uid: string) {
  if (!/^[\w-]{1,64}$/.test(uid)) throw new Error("Bad account id");
  return path.join(ROOT, uid);
}

async function atomicWrite(file: string, data: string | Buffer) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomUUID()}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, file);
}

async function readOrNull(file: string) {
  try {
    return await readFile(file);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export async function readState(uid: string): Promise<{ savedAt?: string; cvId?: string | null } | null> {
  const raw = await readOrNull(path.join(dir(uid), "state.json"));
  return raw ? JSON.parse(raw.toString("utf8")) : null;
}

// Requests can finish in a different order from the keystrokes that scheduled them.
const stateWrites = new Map<string, Promise<boolean>>();
export async function writeState(uid: string, json: string) {
  if (Buffer.byteLength(json) > MAX_STATE) throw new Error("Saved work is too large");
  const next = JSON.parse(json);
  if (!next?.profile || typeof next.profile !== "object" || Array.isArray(next.profile)) throw new Error("Missing background");
  const at = next.savedAt === undefined ? 0 : Date.parse(next.savedAt);
  if (!Number.isFinite(at)) throw new Error("Invalid save date");
  const write = (stateWrites.get(uid) ?? Promise.resolve()).catch(() => {}).then(async () => {
    const previous = await readState(uid);
    if (previous?.savedAt && Date.parse(previous.savedAt) > at) return false;
    await atomicWrite(path.join(dir(uid), "state.json"), json);
    if (previous?.cvId && previous.cvId !== next.cvId) await removeCv(uid, previous.cvId);
    return true;
  });
  stateWrites.set(uid, write);
  try {
    return await write;
  } finally {
    if (stateWrites.get(uid) === write) stateWrites.delete(uid);
  }
}

function cvFile(uid: string, id: string) {
  return path.join(dir(uid), "cvs", createHash("sha256").update(id).digest("hex"));
}

async function removeCv(uid: string, id: string) {
  await rm(cvFile(uid, id), { force: true });
  const meta = await readOrNull(path.join(dir(uid), "cv.json"));
  if (meta && JSON.parse(meta.toString()).id === id) {
    await rm(path.join(dir(uid), "cv.json"), { force: true });
    await rm(path.join(dir(uid), "cv.pdf"), { force: true });
  }
}

export async function readCv(uid: string, expectedId: string | null): Promise<{ id: string; name: string; bytes: Buffer } | null> {
  const id = expectedId ?? (await readOrNull(path.join(dir(uid), "cv-latest")))?.toString();
  if (id) {
    const raw = await readOrNull(cvFile(uid, id));
    if (raw) {
      const end = raw.indexOf(10);
      const { name } = JSON.parse(raw.subarray(0, end).toString());
      return { id, name, bytes: raw.subarray(end + 1) };
    }
  }
  // Accounts created before versioned uploads stored one PDF beside its metadata.
  const meta = await readOrNull(path.join(dir(uid), "cv.json"));
  if (!meta) return null;
  const legacy = JSON.parse(meta.toString()) as { id: string; name: string };
  if (id && legacy.id !== id) return null;
  const bytes = await readOrNull(path.join(dir(uid), "cv.pdf"));
  return bytes && { ...legacy, bytes };
}

export async function writeCv(uid: string, id: string, name: string, bytes: Buffer) {
  if (bytes.length > MAX_CV) throw new Error("That PDF is over 5 MB");
  const file = cvFile(uid, id);
  // Store the filename and PDF together. A pending import cannot evict the selected attachment.
  await atomicWrite(file, Buffer.concat([Buffer.from(JSON.stringify({ name }) + "\n"), bytes]));
  await atomicWrite(path.join(dir(uid), "cv-latest"), id);

  // Clean up abandoned imports on subsequent uploads, protecting the currently selected PDF.
  const active = (await readState(uid))?.cvId;
  const directory = path.dirname(file);
  for (const entry of await readdir(directory)) {
    const candidate = path.join(directory, entry);
    if (!/^[0-9a-f]{64}$/.test(entry) || candidate === file || (active && candidate === cvFile(uid, active))) continue;
    const info = await stat(candidate).catch(() => null);
    if (info && info.mtimeMs < Date.now() - 86400000) await rm(candidate, { force: true });
  }
}

export async function deleteCv(uid: string) {
  await rm(path.join(dir(uid), "cvs"), { recursive: true, force: true });
  for (const f of ["cv-latest", "cv.json", "cv.pdf"]) await rm(path.join(dir(uid), f), { force: true });
}
