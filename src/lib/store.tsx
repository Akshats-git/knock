"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { UserProfile } from "./types";
import { EMPTY_PROFILE } from "@/data/sample-profiles";
import { missingBackground } from "./background";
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
export function replySubject(subject: string) {
  return subject.trim() ? `Re: ${subject.replace(/^(?:Re:\s*)+/i, "")}` : "";
}

export function withDraft(state: KnockState, personId: string, key: string, draft: Draft): KnockState {
  const drafts = { ...state.drafts, [key]: draft };
  const previous = state.drafts[personId];
  if (key === personId && previous && previous.subject !== draft.subject) {
    for (const [kind, day] of [["followup1", "day4"], ["followup2", "day9"]] as const) {
      const replyKey = `${personId}:${kind}`;
      const reply = drafts[replyKey];
      if (!reply || reply.profileRevision !== draft.profileRevision || state.pipeline[personId]?.followupsSent?.[day]) continue;
      if (reply.subject !== (reply.generatedSubject ?? replySubject(previous.subject))) continue;
      const subject = replySubject(draft.subject);
      drafts[replyKey] = { ...reply, subject, generatedSubject: subject, updatedAt: draft.updatedAt, testSentAt: undefined, testSentLabel: undefined };
    }
  }
  return { ...state, drafts };
}

/** Commit the draft and its tracker event together, only for the background that requested it. */
export function recordDraft(state: KnockState, personId: string, key: string, draft: Draft, revision: string): KnockState {
  if (!state.confirmed || state.profileRevision !== revision) return state;
  const item = state.pipeline[personId] ?? { stage: "shortlisted", notes: "", events: [] };
  const pipeline = draft.kind === "first" && item.stage === "shortlisted"
    ? { ...state.pipeline, [personId]: { ...item, stage: "drafted" as const, events: [...item.events, { at: draft.updatedAt, what: "Drafted first email" }] } }
    : state.pipeline;
  const first = state.drafts[personId];
  if (draft.kind !== "first" && first?.profileRevision === revision) {
    const subject = replySubject(first.subject);
    draft = { ...draft, subject, generatedSubject: subject };
  }
  return withDraft({ ...state, pipeline }, personId, key, { ...draft, profileRevision: revision });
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

function restore(saved: Partial<KnockState> | null, fresh: KnockState): KnockState {
  if (!saved) return fresh;
  const next = {
    ...fresh, ...saved,
    cvOwner: saved.cvOwner ?? (saved.confirmed && saved.cvId ? saved.profile?.name?.trim() : undefined),
    profileSource: (saved.profileSource as string) === "sample" || (saved.profileSource === "none" && (saved.profile?.colleges?.length || saved.profile?.pastCompanies?.length)) ? "manual" : saved.profileSource ?? "none",
    profile: {
      ...fresh.profile, ...saved.profile,
      preferences: { ...fresh.profile.preferences, ...saved.profile?.preferences },
    },
  };
  if (missingBackground(next.profile)) next.confirmed = false;
  return next;
}

export function StoreProvider({ userId, userName, children }: { userId: string; userName: string; children: React.ReactNode }) {
  const KEY = `${LEGACY_KEY}:${userId}`;
  const [hydrated, setState] = useState<KnockState | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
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
    const next = restore(saved, fresh);
    snapshot.current = { raw, state: next };
    return next;
  }, [KEY, fresh]);

  useEffect(() => {
    let cancelled = false;
    function readBrowser() {
      try { return read(); } catch { return snapshot.current.state; }
    }
    async function load() {
      try {
        const res = await fetch("/api/state", { cache: "no-store", headers: { "X-Knock-Account": userId } });
        if (cancelled) return;
        if (res.status === 401) { window.location.reload(); return; }
        if (!res.ok) throw new Error();
        const { state: server } = await res.json() as { state: KnockState | null };
        if (cancelled) return;
        const local = readBrowser();
        if (server && (!snapshot.current.raw || (server.savedAt ?? "") > (local.savedAt ?? ""))) {
          const restored = restore(server, fresh);
          snapshot.current.state = restored;
          const raw = JSON.stringify(restored);
          try {
            localStorage.setItem(KEY, raw);
            snapshot.current.raw = raw;
          } catch { /* The server copy remains available in memory. */ }
        } else if (snapshot.current.raw && (!server || (local.savedAt ?? "") > (server.savedAt ?? ""))) {
          pushToServer(userId, JSON.stringify(local));
        }
        setState(snapshot.current.state);
      } catch {
        if (cancelled) return;
        const local = readBrowser();
        if (snapshot.current.raw) {
          setState(local);
          toast.error("Could not load your server copy. Showing the work saved in this browser.", { id: "load-failed" });
        } else {
          setLoadFailed(true);
        }
      }
    }
    void load();
    const sync = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null) setState(readBrowser());
    };
    window.addEventListener("storage", sync);
    return () => { cancelled = true; window.removeEventListener("storage", sync); };
  }, [read, KEY, userId, fresh, loadAttempt]);

  const update = useCallback((fn: (s: KnockState) => KnockState) => {
    // Read the current account before applying a change, including changes from a second tab.
    let current = snapshot.current.state;
    try { current = read(); } catch { /* Use the in-memory copy when browser storage is unavailable. */ }
    let next = fn(current);
    if (next !== current) {
      const previous = Date.parse(current.savedAt ?? "") || 0;
      next = { ...next, savedAt: new Date(Math.max(Date.now(), previous + 1)).toISOString() };
      snapshot.current.state = next;
      const raw = JSON.stringify(next);
      try {
        localStorage.setItem(KEY, raw);
        snapshot.current.raw = raw;
      } catch { /* Keep the in-memory update and send it to the server. */ }
      pushToServer(userId, raw);
    }
    setState(next);
  }, [KEY, read, userId]);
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
  if (loadFailed && !ready) return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="display text-2xl">Couldn’t load your saved work</h1>
      <p className="my-4">Check your connection and try again.</p>
      <button className="rounded-full bg-ink px-4 py-2 text-white" onClick={() => {
        setLoadFailed(false);
        setLoadAttempt(n => n + 1);
      }}>Retry loading saved work</button>
    </main>
  );
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

// Saves to this machine shortly after the last change, so typing does not send a request per key.
// A save still waiting when the page is hidden or closed is sent straight away.
let pending: { timer: ReturnType<typeof setTimeout>; raw: string; userId: string } | null = null;
const saving = new Set<Promise<void>>();

export async function flushSaves() {
  if (pending) {
    clearTimeout(pending.timer);
    const { raw, userId } = pending;
    pending = null;
    const request = fetch("/api/state", {
      method: "PUT", headers: { "X-Knock-Account": userId }, body: raw, keepalive: new Blob([raw]).size < 60000,
    }).then(r => {
      if (r.status === 409) return;
      if (!r.ok) throw new Error();
    }).catch(() => {
      toast.error("Could not save your work to the server. Check your connection.", { id: "save-failed" });
    }).finally(() => saving.delete(request));
    saving.add(request);
  }
  await Promise.all(saving);
}

function pushToServer(userId: string, raw: string) {
  if (pending && pending.userId !== userId) void flushSaves();
  if (pending) clearTimeout(pending.timer);
  pending = { userId, raw, timer: setTimeout(flushSaves, 400) };
}
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", flushSaves);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void flushSaves(); });
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside StoreProvider");
  return c;
}

// IndexedDB caches the PDF selected for a test send.
const DB = "knock";
function idb(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
export async function storeCv(userId: string, attachment: { id: string; file: File } | null, signal?: AbortSignal) {
  const headers = { "X-Knock-Account": userId };
  if (!attachment) {
    await Promise.all([
      fetch("/api/state/cv", { method: "DELETE", headers }).then(r => { if (!r.ok) throw new Error("Could not remove the CV."); }),
      storeLocal(userId, null).catch(() => {}),
    ]);
    return;
  }
  const fd = new FormData();
  fd.append("cv", attachment.file);
  fd.append("id", attachment.id);
  const [remote, local] = await Promise.allSettled([
    fetch("/api/state/cv", { method: "PUT", body: fd, headers, signal }).then(r => { if (!r.ok) throw new Error("Could not save the CV."); }),
    storeLocal(userId, attachment),
  ]);
  if (signal?.aborted) throw signal.reason;
  if (remote.status === "rejected") {
    if (local.status === "rejected") throw remote.reason;
    toast.info("Your PDF is saved in this browser only. Upload it again to use it on another device.");
  }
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
  const res = await fetch(`/api/state/cv?id=${encodeURIComponent(expectedId)}`, { cache: "no-store", headers: { "X-Knock-Account": userId } });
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
