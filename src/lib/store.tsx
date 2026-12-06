"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { UserProfile } from "./types";
import { EMPTY_PROFILE, SAMPLE_PROFILES } from "@/data/sample-profiles";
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
  events: { at: string; what: string }[];
  sentAt?: string;
  followups?: { day4?: string; day9?: string };
}

export interface KnockState {
  profile: UserProfile;
  profileSource: "none" | "sample" | "cv" | "manual";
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
  loadSample: (key: keyof typeof SAMPLE_PROFILES) => void;
  setStage: (personId: string, stage: Stage, what?: string) => void;
  reset: () => void;
}
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ userId, userName, children }: { userId: string; userName: string; children: React.ReactNode }) {
  const KEY = `${LEGACY_KEY}:${userId}`;
  const [state, setState] = useState<KnockState>(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      let raw = localStorage.getItem(KEY);
      // Work saved before accounts existed moves to the first account that signs in on this browser.
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (!raw && legacy) {
        raw = legacy;
        localStorage.setItem(KEY, legacy);
        localStorage.removeItem(LEGACY_KEY);
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      if (raw) setState({ ...INITIAL, ...JSON.parse(raw) });
      else setState({ ...INITIAL, profile: { ...INITIAL.profile, name: userName } }); // a new account starts with its own name filled in
    } catch {
      setState({ ...INITIAL, profile: { ...INITIAL.profile, name: userName } });
      toast.error("Could not read the background saved in this browser.");
    }
    setReady(true);
  }, [KEY, userId, userName]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      toast.error("Browser storage is unavailable. Changes will last only in this tab.", { id: "storage-unavailable" });
    }
  }, [state, ready, KEY]);

  const update = useCallback((fn: (s: KnockState) => KnockState) => setState(fn), []);
  const loadSample = useCallback((key: keyof typeof SAMPLE_PROFILES) => {
    const profileRevision = crypto.randomUUID();
    setState((s) => ({
      ...s, profile: { ...SAMPLE_PROFILES[key], email: s.profile.email }, profileSource: "sample",
      confirmed: false, profileRevision, cvId: null, cvName: null, cvOwner: undefined,
    }));
    void storeCv(userId, null).catch(() => {});
  }, [userId]);
  const setStage = useCallback((personId: string, stage: Stage, what?: string) => {
    setState((s) => {
      const prev = s.pipeline[personId] ?? { stage: "shortlisted", notes: "", events: [] };
      const at = new Date().toISOString();
      const next: PipelineItem = { ...prev, stage, events: [...prev.events, { at, what: what ?? `Moved to ${STAGES.find((x) => x.id === stage)?.label}` }] };
      if (stage === "sent" && !prev.sentAt) {
        next.sentAt = at;
        const d = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
        next.followups = { day4: d(4), day9: d(9) };
      }
      return { ...s, pipeline: { ...s.pipeline, [personId]: next } };
    });
  }, []);
  const reset = useCallback(() => {
    setState({ ...INITIAL, profileRevision: crypto.randomUUID() });
    void storeCv(userId, null).catch(() => {});
  }, [userId]);

  const value = useMemo(() => ({ userId, state, ready, update, loadSample, setStage, reset }), [userId, state, ready, update, loadSample, setStage, reset]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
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
  const db = await idb();
  try {
    return await new Promise<File>((resolve, reject) => {
      const r = db.transaction("files").objectStore("files").get(`cv:${userId}`);
      r.onsuccess = () => r.result?.id === expectedId && r.result.file instanceof File
        ? resolve(r.result.file)
        : reject(new Error("This attachment is unavailable. Upload the PDF again or uncheck the attachment."));
      r.onerror = () => reject(r.error);
    });
  } finally { db.close(); }
}
