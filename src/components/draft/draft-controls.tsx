"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { Button, TogglePill } from "@/components/ui";
import { ASK_LABEL } from "@/lib/draft";
import type { AskMode } from "@/lib/store";
import type { Signal } from "@/lib/score";

export interface WriterStatus { running: boolean; ready: boolean; model: string }

/** What the draft leads with and asks for, the regenerate action, and which writer is in use. */
export function DraftControls({ signals, hook, setHook, ask, setAsk, busy, canWrite, hasDraft, edited, llm, onGenerate }: {
  signals: Signal[];
  hook: string | null;
  setHook: (h: string | null) => void;
  ask: AskMode;
  setAsk: (a: AskMode) => void;
  busy: boolean;
  canWrite: boolean;
  hasDraft: boolean;
  edited: boolean;
  llm: WriterStatus | null;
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
      {edited && <p className="mt-2 text-[12px] text-faded">Your edits are kept as constraints when you rewrite.</p>}
      {llm && (
        <p className="mt-3 border-t border-rule-soft pt-3 text-[12px] leading-relaxed text-faded">
          {llm.ready ? (
            <>Written by {llm.model}, an open model running on this machine through Ollama.</>
          ) : llm.running ? (
            <>Ollama is running but {llm.model} is not pulled. Run <code className="rounded bg-rule-soft px-1">ollama pull {llm.model}</code>; until then drafts use the template.</>
          ) : (
            <>Ollama is not running, so drafts use the template. Start it with <code className="rounded bg-rule-soft px-1">ollama serve</code>.</>
          )}
        </p>
      )}
    </section>
  );
}
