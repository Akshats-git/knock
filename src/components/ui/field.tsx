"use client";

import { useState } from "react";
import { Chip } from "./chip";

export const inputCls =
  "w-full rounded-xl bg-sheet px-3.5 h-11 text-[14px] shadow-[0_0_0_1.5px_var(--ink)] outline-none transition-shadow duration-150 focus:shadow-[0_0_0_2px_var(--ink),3px_3px_0_var(--pill)] placeholder:text-faded/70";

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-[0.1em] text-ink/70 uppercase">{label}</span>
        {hint && <span className="text-[12px] text-faded">{hint}</span>}
      </span>
      <div className="mt-1.5">{children}</div>
      {error && <span className="mt-1 block text-[12.5px] text-postmark">{error}</span>}
    </label>
  );
}

/** Editable list of chips with a free-text adder. */
export function ChipField({ label, values, onChange, placeholder, format }: { label: string; values: string[]; onChange: (v: string[]) => void; placeholder?: string; format?: (v: string) => string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft("");
  };
  return (
    <div className="py-3.5">
      <div className="mb-2 text-[12.5px] text-faded">{label}</div>
      <div className="flex flex-wrap items-center gap-1.5">
        {values.map((v) => (
          <Chip key={v} onRemove={() => onChange(values.filter((x) => x !== v))}>
            {format ? format(v) : v}
          </Chip>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            } else if (e.key === "Backspace" && !draft && values.length) onChange(values.slice(0, -1));
          }}
          onBlur={add}
          placeholder={values.length ? "Add" : (placeholder ?? "Add")}
          aria-label={`Add to ${label}`}
          className="min-w-24 flex-1 bg-transparent py-0.5 text-[13.5px] outline-none placeholder:text-faded/60"
        />
      </div>
    </div>
  );
}
