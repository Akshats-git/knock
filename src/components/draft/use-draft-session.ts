"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { WriterStatus } from "./draft-controls";

export interface DraftSession {
  email: string | null;
  smtp: boolean;
  llm: WriterStatus;
}

export function useDraftSession(userId: string) {
  const [session, setSession] = useState<DraftSession | null>(null);
  const [error, setError] = useState(false);
  const active = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    active.current?.abort();
    const request = new AbortController();
    active.current = request;
    try {
      const res = await fetch("/api/session", { signal: request.signal, cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (request.signal.aborted) return;
      if (data.accountId !== undefined && data.accountId !== userId) {
        window.location.reload();
        return;
      }
      setSession(data);
      setError(false);
    } catch {
      if (!request.signal.aborted) {
        setSession(null);
        setError(true);
      }
    }
  }, [userId]);

  useEffect(() => {
    // The request updates React state only when the fetch completes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    const visible = () => { if (!document.hidden) void refresh(); };
    window.addEventListener("focus", visible);
    document.addEventListener("visibilitychange", visible);
    return () => {
      active.current?.abort();
      window.removeEventListener("focus", visible);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);

  return { session, sessionError: error, refresh };
}
