"use client";

import type { AskMode, Draft } from "./store";
import type { UserProfile } from "./types";

/** One call to /api/draft, shaped into the Draft the store keeps. Shared by the draft page and the review queue. */
export async function requestDraft(opts: {
  profile: UserProfile;
  personId: string;
  hook: string | null;
  ask: AskMode;
  kind: Draft["kind"];
  selected?: string[];
  edits?: string;
  firstEmail?: string;
  signal?: AbortSignal;
}): Promise<Draft> {
  const { signal, ...body } = opts;
  const res = await fetch("/api/draft", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error || "Could not write a draft.");
  return {
    subject: j.subject,
    body: j.body,
    claims: j.claims,
    askMode: opts.ask,
    hook: j.hook === undefined ? opts.hook : j.hook,
    factIds: j.factIds,
    source: j.source,
    model: j.model,
    replaced: j.replaced,
    kind: opts.kind,
    generatedBody: j.body,
    generatedSubject: j.subject,
    updatedAt: new Date().toISOString(),
  };
}
