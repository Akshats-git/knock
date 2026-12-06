import "server-only";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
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
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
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

export async function readState(uid: string): Promise<unknown | null> {
  const raw = await readOrNull(path.join(dir(uid), "state.json"));
  return raw ? JSON.parse(raw.toString("utf8")) : null;
}

export async function writeState(uid: string, json: string) {
  if (json.length > MAX_STATE) throw new Error("Saved work is too large");
  JSON.parse(json); // reject anything that is not JSON before it replaces good data
  await atomicWrite(path.join(dir(uid), "state.json"), json);
}

export async function readCv(uid: string): Promise<{ id: string; name: string; bytes: Buffer } | null> {
  const meta = await readOrNull(path.join(dir(uid), "cv.json"));
  const bytes = await readOrNull(path.join(dir(uid), "cv.pdf"));
  if (!meta || !bytes) return null;
  const { id, name } = JSON.parse(meta.toString("utf8")) as { id: string; name: string };
  return { id, name, bytes };
}

export async function writeCv(uid: string, id: string, name: string, bytes: Buffer) {
  if (bytes.length > MAX_CV) throw new Error("That PDF is over 5 MB");
  await atomicWrite(path.join(dir(uid), "cv.pdf"), bytes);
  await atomicWrite(path.join(dir(uid), "cv.json"), JSON.stringify({ id, name }));
}

export async function deleteCv(uid: string) {
  for (const f of ["cv.json", "cv.pdf"]) await unlink(path.join(dir(uid), f)).catch(() => {});
}
