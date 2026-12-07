"use client";

import { ArrowRight } from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";

/** Sticky footer for reviewing and confirming a background. */
export function ConfirmBar({ shared, canConfirm, missing, onConfirm }: { shared: number; canConfirm: boolean; missing: string; onConfirm: () => void }) {
  return (
    <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+64px)] z-20 mt-6 md:bottom-5">
      <div className="mx-auto flex max-w-[760px] items-center gap-3 rounded-full bg-ink/95 py-2 pr-2 pl-5 text-white shadow-[4px_5px_0_var(--pill)] backdrop-blur">
        <p className="min-w-0 flex-1 truncate text-[14px]">
          {canConfirm ? (
            <>
              <span className="display text-[20px] text-pill"><CountUp key={shared} to={shared} duration={0.6} /></span>{" "}
              <span className="sm:hidden">share ground</span>
              <span className="hidden sm:inline">founders share ground with you</span>
            </>
          ) : (
            <span className="text-white/75">{missing}</span>
          )}
        </p>
        <button type="button" disabled={!canConfirm} onClick={onConfirm} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-pill px-4 text-[14px] font-semibold text-[#1f1418] transition-colors duration-150 hover:bg-white disabled:bg-white/15 disabled:text-white/50">
          Confirm and rank <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}
