"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { UserProfile } from "./types";
import { EMPTY_PROFILE } from "@/data/sample-profiles";
import { followupDates } from "./pipeline";
import { toast } from "sonner";

export type AskMode = "internship" | "chat" | "contribution";
export type Stage = "shortlisted" | "drafted" | "sent" | "replied" | "call" | "closed";
export const STAGES: { id: Stage; label: string }[] = [
  { id: "shortlisted", label: "Shortlisted" },
  { id: "drafted", label: "Drafted" },
  { id: "sent", label: "Sent" },
  { id: "replied", label: "Replied" },
  { id: "call", label: "Call booked" },
  { id: "closed", label: "Closed" },
];

export interface Claim { sentence: string; factIds: string[] }
export interface Draft {
  profileRevision?: string; // Older saved drafts need review before sending.
  subject: string;
  body: string;
  claims: Claim[];
  askMode: AskMode;
  hook: string | null; // signal label chosen as the lead
  factIds: string[]; // facts included in the pack
  source: "llm" | "template";
  model?: string;
  kind: "first" | "followup1" | "followup2";
  generatedBody: string; // last body the writer produced, to detect user edits
  generatedSubject?: string;
  testSentAt?: string;
  testSentLabel?: string;
  replaced?: { slot: string; reason: string }[]; // model sentences swapped for template ones
  updatedAt: string;
}
export interface PipelineItem {
  stage: Stage;
  notes: string;
  events: { at: string; what: string; stage?: Stage }[];
  sentAt?: string;
  followupsSent?: { day4?: string; day9?: string };
  followups?: { day4?: string; day9?: string };
}

export interface KnockState {
  profile: UserProfile;
  profileSource: "none" | "cv" | "manual";
  savedAt?: string; // newest copy wins between this browser and the copy saved on this machine
  confirmed: boolean;
  drafts: Record<string, Draft>; // key: personId or personId:followup1
  pipeline: Record<string, PipelineItem>;
  dismissed: string[];
  cvName: string | null;
  cvId: string | null;
  cvOwner?: string; // Confirmed sender name. An uploaded CV can be corrected before first confirmation.
  profileRevision: string;
}

const INITIAL: KnockState = { profile: EMPTY_PROFILE, profileSource: "none", confirmed: false, drafts: {}, pipeline: {}, dismissed: [], cvName: null, cvId: null, profileRevision: "initial" };
const LEGACY_KEY = "knock:v1";
/** Commit the draft and its tracker event together, only for the background that requested it. */
export function recordDraft(state: KnockState, personId: string, key: string, draft: Draft, revision: string): KnockState {
  if (!state.confirmed || state.profileRevision !== revision) return state;
  const item = state.pipeline[personId] ?? { stage: "shortlisted", notes: "", events: [] };
  const pipeline = draft.kind === "first" && item.stage === "shortlisted"
    ? { ...state.pipeline, [personId]: { ...item, stage: "drafted" as const, events: [...item.events, { at: draft.updatedAt, what: "Drafted first email" }] } }
    : state.pipeline;
  return { ...state, pipeline, drafts: { ...state.drafts, [key]: { ...draft, profileRevision: revision } } };
}

interface Ctx {
  userId: string;
  state: KnockState;
  ready: boolean;
  update: (fn: (s: KnockState) => KnockState) => void;
  setStage: (personId: string, stage: Stage, what?: string) => void;
  reset: () => void;
}
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ userId, userName, children }: { userId: string; userName: string; children: React.ReactNode }) {
  const KEY = `${LEGACY_KEY}:${userId}`;
  const [hydrated, setState] = useState<KnockState | null>(null);
  const ready = hydrated !== null;
  const state = hydrated ?? INITIAL;

  const fresh = useMemo(() => ({ ...INITIAL, profile: { ...INITIAL.profile, name: userName } }), [userName]);
  const snapshot = useRef<{ raw?: string | null; state: KnockState }>({ state: fresh });

  const read = useCallback(() => {
    let raw = localStorage.getItem(KEY);
    if (raw === snapshot.current.raw) return snapshot.current.state;
    if (raw === null && snapshot.current.raw === undefined) {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        localStorage.setItem(KEY, legacy);
        localStorage.removeItem(LEGACY_KEY);
        raw = legacy;
      }
    }
    const saved: Partial<KnockState> | null = raw ? JSON.parse(raw) : null;
    const next = saved ? {
      ...fresh, ...saved,
      cvOwner: saved.cvOwner ?? (saved.confirmed && saved.cvId ? saved.profile?.name?.trim() : undefined),
      profileSource: (saved.profileSource as string) === "sample" || (saved.profileSource === "none" && (saved.profile?.colleges?.length || saved.profile?.pastCompanies?.length)) ? "manual" : saved.profileSource ?? "none",
      profile: {
        ...fresh.profile, ...saved.profile,
        preferences: { ...fresh.profile.preferences, ...saved.profile?.preferences },
      },
    } : fresh;
    snapshot.current = { raw, state: next };
    return next;
  }, [KEY, fresh]);

  useEffect(() => {
    function refresh() {
      try {
        setState(read());
      } catch {
        setState(snapshot.current.state);
        toast.error("Could not read the background saved in this browser.", { id: "storage-unavailable" });
      }
    }
    let cancelled = false;
    // The copy saved for this account on this machine follows you across browsers and ports.
    fetch("/api/state", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((json: { state: KnockState | null } | null) => {
        if (cancelled) return;
        try {
          const server = json?.state;
          const local = localStorage.getItem(KEY);
          const localAt: string = local ? JSON.parse(local).savedAt ?? "" : "";
          if (server && (!local || (server.savedAt ?? "") > localAt)) localStorage.setItem(KEY, JSON.stringify(server));
          else if (local && (!server || localAt > (server.savedAt ?? ""))) pushToServer(local);
        } catch { /* fall back to whatever this browser has */ }
        refresh();
      });
    const sync = (event: StorageEvent) => { if (event.key === KEY || event.key === null) refresh(); };
    window.addEventListener("storage", sync);
    return () => { cancelled = true; window.removeEventListener("storage", sync); };
  }, [read, KEY]);

  const update = useCallback((fn: (s: KnockState) => KnockState) => {
    // Read the current account before applying a change, including changes from a second tab.
    let current = snapshot.current.state;
    let canSave = true;
    try { current = read(); } catch { canSave = false; }
    let next = fn(current);
    if (next !== current) {
      next = { ...next, savedAt: new Date().toISOString() };
      snapshot.current.state = next;
      const raw = JSON.stringify(next);
      try {
        if (canSave) {
          localStorage.setItem(KEY, raw);
          snapshot.current.raw = raw;
        }
      } catch { canSave = false; }
      pushToServer(raw);
    }
    setState(next);
  }, [KEY, read]);
  const setStage = useCallback((personId: string, stage: Stage, what?: string) => {
    update((s) => {
      const prev = s.pipeline[personId] ?? { stage: "shortlisted", notes: "", events: [] };
      const at = new Date().toISOString();
      const next: PipelineItem = { ...prev, stage, events: [...prev.events, { at, stage, what: what ?? `Moved to ${STAGES.find((x) => x.id === stage)?.label}` }] };
      if (stage === "sent" && !prev.sentAt) {
        next.sentAt = at;
        next.followups = followupDates(new Date(at));
      } else if (stage === "drafted" || stage === "shortlisted") {
        delete next.sentAt;
        delete next.followups;
        delete next.followupsSent;
      }
      return { ...s, pipeline: { ...s.pipeline, [personId]: next } };
    });
  }, [update]);
  const reset = useCallback(() => {
    update(() => ({ ...fresh, profileRevision: crypto.randomUUID() }));
    void storeCv(userId, null).catch(() => {});
  }, [fresh, update, userId]);

  const value = useMemo(() => ({ userId, state, ready, update, setStage, reset }), [userId, state, ready, update, setStage, reset]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

// Saves to this machine shortly after the last change, so typing does not send a request per key.
// A save still waiting when the page is hidden or closed is sent straight away.
let pending: { timer: ReturnType<typeof setTimeout>; raw: string } | null = null;
function send(raw: string) {
  return fetch("/api/state", { method: "PUT", body: raw, keepalive: raw.length < 60000 })
    .then((r) => { if (!r.ok) throw new Error(); })
    .catch(() => toast.error("Could not save your work to this machine. It is kept in this browser for now.", { id: "save-failed" }));
}
function flush() {
  if (!pending) return;
  clearTimeout(pending.timer);
  const { raw } = pending;
  pending = null;
  void send(raw);
}
function pushToServer(raw: string) {
  if (pending) clearTimeout(pending.timer);
  pending = { raw, timer: setTimeout(flush, 400) };
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
}

// CV bytes live in IndexedDB so the test send can attach them.
const DB = "knock";
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function storeCv(userId: string, attachment: { id: string; file: File } | null) {
  // Keep a copy on this machine too, so the CV is still there in another browser or after clearing storage.
  if (attachment) {
    const fd = new FormData();
    fd.append("cv", attachment.file);
    fd.append("id", attachment.id);
    await fetch("/api/state/cv", { method: "PUT", body: fd }).then((r) => { if (!r.ok) throw new Error("Could not save the CV."); });
  } else {
    void fetch("/api/state/cv", { method: "DELETE" }).catch(() => {});
  }
  await storeLocal(userId, attachment);
}

async function storeLocal(userId: string, attachment: { id: string; file: File } | null) {
  const db = await idb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("files", "readwrite");
      const files = tx.objectStore("files");
      if (attachment) files.put(attachment, `cv:${userId}`);
      else files.delete(`cv:${userId}`);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      tx.onerror = () => reject(tx.error);
    });
  } finally { db.close(); }
}

export async function loadCv(userId: string, expectedId: string): Promise<File> {
  const local = await loadLocal(userId, expectedId).catch(() => null);
  if (local) return local;
  const res = await fetch("/api/state/cv", { cache: "no-store" });
  if (!res.ok || res.headers.get("X-Cv-Id") !== expectedId) throw new Error("This attachment is unavailable. Upload the PDF again or uncheck the attachment.");
  const file = new File([await res.blob()], decodeURIComponent(res.headers.get("X-Cv-Name") ?? "cv.pdf"), { type: "application/pdf" });
  await storeLocal(userId, { id: expectedId, file }).catch(() => {});
  return file;
}

async function loadLocal(userId: string, expectedId: string): Promise<File | null> {
  const db = await idb();
  try {
    return await new Promise<File | null>((resolve, reject) => {
      const r = db.transaction("files").objectStore("files").get(`cv:${userId}`);
      r.onsuccess = () => resolve(r.result?.id === expectedId && r.result.file instanceof File ? r.result.file : null);
      r.onerror = () => reject(r.error);
    });
  } finally { db.close(); }
}
