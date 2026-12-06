"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { UserProfile } from "./types";
import { EMPTY_PROFILE } from "@/data/sample-profiles";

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
}

const INITIAL: KnockState = { profile: EMPTY_PROFILE, profileSource: "none", confirmed: false, drafts: {}, pipeline: {}, dismissed: [], cvName: null };
const LEGACY_KEY = "knock:v1";
/** Set by the provider so the CV store below is per account too. */
let activeUser = "anon";

interface Ctx {
  state: KnockState;
  ready: boolean;
  update: (fn: (s: KnockState) => KnockState) => void;
  setStage: (personId: string, stage: Stage, what?: string) => void;
  reset: () => void;
}
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ userId, userName, children }: { userId: string; userName: string; children: React.ReactNode }) {
  const KEY = `${LEGACY_KEY}:${userId}`;
  const [state, setState] = useState<KnockState>(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    activeUser = userId;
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
    } catch {}
    setReady(true);
  }, [KEY, userId, userName]);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready, KEY]);

  const update = useCallback((fn: (s: KnockState) => KnockState) => setState(fn), []);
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
  const reset = useCallback(() => setState(INITIAL), []);

  const value = useMemo(() => ({ state, ready, update, setStage, reset }), [state, ready, update, setStage, reset]);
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
export async function saveCv(file: Blob) {
  const db = await idb();
  await new Promise<void>((res, rej) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(file, `cv:${activeUser}`);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}
export async function loadCv(): Promise<Blob | null> {
  const db = await idb();
  return new Promise((res) => {
    const r = db.transaction("files").objectStore("files").get(`cv:${activeUser}`);
    r.onsuccess = () => res((r.result as Blob) ?? null);
    r.onerror = () => res(null);
  });
}
