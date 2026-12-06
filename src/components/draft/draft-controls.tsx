"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { Button, TogglePill } from "@/components/ui";
import { ASK_LABEL } from "@/lib/draft";
import type { AskMode } from "@/lib/store";
import type { Signal } from "@/lib/score";

export interface WriterStatus { running: boolean; ready: boolean; model: string }

/** What the draft leads with and asks for, and the rewrite action. */
export function DraftControls({ signals, hook, setHook, ask, setAsk, busy, canWrite, hasDraft, edited, onGenerate }: {
  signals: Signal[];
  hook: string | null;
  setHook: (h: string | null) => void;
  ask: AskMode;
  setAsk: (a: AskMode) => void;
  busy: boolean;
  canWrite: boolean;
  hasDraft: boolean;
  edited: boolean;
  onGenerate: () => void;
}) {
  return (
    <section className="rounded-xl bg-sheet p-4 shadow-panel">
      <h2 className="text-[14px] font-semibold">Lead with</h2>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {signals.map((s) => (
          <TogglePill key={s.label} on={hook === s.label} onClick={() => setHook(s.label)}>{s.label}</TogglePill>
        ))}
        <TogglePill on={hook === null} onClick={() => setHook(null)}>What I built</TogglePill>
      </div>
      <h2 className="mt-5 text-[14px] font-semibold">Ask for</h2>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {(Object.keys(ASK_LABEL) as AskMode[]).map((a) => (
          <TogglePill key={a} on={ask === a} onClick={() => setAsk(a)}>{ASK_LABEL[a]}</TogglePill>
        ))}
      </div>
      <Button className="mt-5 w-full" onClick={onGenerate} disabled={busy || !canWrite}>
        {busy ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" /> : <RefreshCw size={15} />}
        {hasDraft ? "Rewrite draft" : "Write draft"}
      </Button>
      {edited && <p className="mt-2 text-[12px] text-faded">You can review a rewrite before replacing your edits.</p>}
    </section>
  );
}
