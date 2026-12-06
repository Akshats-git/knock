"use client";

import { clsx } from "clsx";
import { FileText, Loader2, MapPin, RefreshCw } from "lucide-react";
import type { UserProfile } from "@/lib/types";
import { useCvPicker } from "./cv-drop";

const bare = "w-full min-w-0 rounded-md bg-transparent outline-none placeholder:text-faded/60 focus:bg-rose-soft/40";

/** Who you are, edited in place, with the CV you uploaded. Dropping a new PDF anywhere on it replaces the CV. */
export function ProfileCard({ p, set, cvName, parsing, onFile }: { p: UserProfile; set: (patch: Partial<UserProfile>) => void; cvName: string | null; parsing: boolean; onFile: (f: File) => void }) {
  const { over, dropProps, picker, open } = useCvPicker(onFile);
  const initials = p.name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?";
  return (
    <section
      {...dropProps}
      aria-label="Your profile"
      className={clsx(
        "relative overflow-hidden rounded-[24px] bg-sheet p-5 shadow-panel transition-shadow duration-200 sm:p-7",
        over && "shadow-[0_0_0_2px_var(--rose)]",
      )}
    >
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_90%_at_0%_0%,var(--rose-soft),transparent_60%),radial-gradient(80%_80%_at_100%_0%,#ffeadd,transparent_55%)]" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end">
        <span className="flex size-20 shrink-0 items-center justify-center rounded-[22px] bg-gradient-to-br from-rose to-postmark font-serif text-[30px] text-white shadow-[0_0_0_5px_var(--sheet),0_16px_30px_-14px_rgba(212,42,102,0.7)]">
          {initials}
        </span>
        <div className="min-w-0 flex-1 pt-1">
          <input aria-label="Name" className={clsx(bare, "display -mx-1 px-1 text-[30px] leading-tight sm:text-[36px]")} value={p.name} placeholder="Your name" onChange={(e) => set({ name: e.target.value })} />
          <input aria-label="One line about you" className={clsx(bare, "-mx-1 mt-1 px-1 py-0.5 text-[15px] text-faded")} value={p.headline} placeholder="One line about you" onChange={(e) => set({ headline: e.target.value })} />
        </div>
      </div>
      <div className="relative mt-5 flex flex-wrap items-center gap-2 border-t border-rule-soft pt-4 text-[13.5px]">
        <label className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-faded focus-within:shadow-[0_0_0_2px_var(--rose)]">
          <MapPin size={14} />
          <input data-ring="parent" aria-label="Current city" className="w-28 bg-transparent text-ink outline-none placeholder:text-faded/70" value={p.currentCity} placeholder="Current city" onChange={(e) => set({ currentCity: e.target.value })} />
        </label>
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-paper px-3 py-1.5">
          {parsing ? <Loader2 size={14} className="animate-spin text-rose motion-reduce:animate-none" /> : <FileText size={14} className="text-rose" />}
          <span className="max-w-[16rem] truncate">{parsing ? "Reading your CV" : cvName ?? "No CV attached"}</span>
        </span>
        <button type="button" onClick={open} disabled={parsing} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-rose-deep transition-colors duration-150 hover:bg-rose-soft disabled:opacity-50">
          <RefreshCw size={13} /> {cvName ? "Replace" : "Upload CV"}
        </button>
        {picker}
      </div>
    </section>
  );
}
