"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import CountUp from "@/components/reactbits/CountUp";

/** Sticky footer: a live count of founders you share ground with, and the one action on the page. */
export function ConfirmBar({ shared, confirmed, canConfirm, missing, onConfirm }: { shared: number; confirmed: boolean; canConfirm: boolean; missing: string; onConfirm: () => void }) {
  return (
    <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+64px)] z-20 mt-6 md:bottom-5">
      <div className="mx-auto flex max-w-[760px] items-center gap-3 rounded-full bg-ink/95 py-2 pr-2 pl-5 text-white shadow-[0_20px_40px_-18px_rgba(31,20,24,0.7)] backdrop-blur">
        <p className="min-w-0 flex-1 truncate text-[14px]">
          {canConfirm ? (
            <>
              <span className="font-serif text-[20px] text-[#ffb3cb]"><CountUp key={shared} to={shared} duration={0.6} /></span>{" "}
              <span className="sm:hidden">share ground</span>
              <span className="hidden sm:inline">founders share ground with you</span>
            </>
          ) : (
            <span className="text-white/75">{missing}</span>
          )}
        </p>
        {confirmed ? (
          <Link href="/app/founders" className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-rose-soft">
            <Check size={15} className="text-verified" /> See founders <ArrowRight size={15} />
          </Link>
        ) : (
          <button type="button" disabled={!canConfirm} onClick={onConfirm} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-rose px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-rose-deep disabled:bg-white/15 disabled:text-white/50">
            Confirm and rank <ArrowRight size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
