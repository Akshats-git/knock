"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { companyById, facts, personById } from "./data";
import { requestDraft } from "./drafting";
import { commonGround } from "./score";
import { useStore } from "./store";

interface QueueState {
  ids: string[]; // founders in this batch, in rank order
  done: string[];
  failed: string[];
  current: string | null;
  running: boolean;
}
interface QueueCtx {
  queue: QueueState;
  start: (ids: string[]) => void;
  stop: () => void;
  clear: () => void;
}

const EMPTY: QueueState = { ids: [], done: [], failed: [], current: null, running: false };
const Ctx = createContext<QueueCtx | null>(null);

/**
 * Review queue: drafts a batch of founders one at a time (a local model handles one request at a time
 * well), with the strongest shared ground as the hook and an internship ask. Runs while you move between pages.
 */
export function QueueProvider({ children }: { children: React.ReactNode }) {
  const { state, update, setStage } = useStore();
  const [queue, setQueue] = useState<QueueState>(EMPTY);
  const abort = useRef<AbortController | null>(null);
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  }, [state]);

  const start = useCallback(
    async (ids: string[]) => {
      if (!ids.length) return;
      abort.current?.abort();
      const ctrl = new AbortController();
      abort.current = ctrl;
      setQueue({ ids, done: [], failed: [], current: null, running: true });
      for (const id of ids) {
        if (ctrl.signal.aborted) break;
        const person = personById.get(id);
        const company = person && companyById.get(person.companyId);
        if (!person || !company) continue;
        setQueue((q) => ({ ...q, current: id }));
        const profile = live.current.profile;
        const hook = commonGround(profile, person, company, facts).signals.find((s) => s.kind !== "city")?.label ?? null;
        try {
          const d = await requestDraft({ profile, personId: id, hook, ask: "internship", kind: "first", signal: ctrl.signal });
          update((s) => ({ ...s, drafts: { ...s.drafts, [id]: d } }));
          const stage = live.current.pipeline[id]?.stage;
          if (!stage || stage === "shortlisted") setStage(id, "drafted", "Drafted first email (review queue)");
          setQueue((q) => ({ ...q, done: [...q.done, id] }));
        } catch {
          if (ctrl.signal.aborted) break;
          setQueue((q) => ({ ...q, failed: [...q.failed, id] }));
        }
      }
      setQueue((q) => ({ ...q, current: null, running: false }));
    },
    [update, setStage],
  );

  const stop = useCallback(() => {
    abort.current?.abort();
    setQueue((q) => ({ ...q, current: null, running: false }));
  }, []);
  const clear = useCallback(() => {
    abort.current?.abort();
    setQueue(EMPTY);
  }, []);

  const value = useMemo(() => ({ queue, start, stop, clear }), [queue, start, stop, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useQueue() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useQueue outside QueueProvider");
  return c;
}
