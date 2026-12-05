"use client";

import { clsx } from "clsx";
import { X } from "lucide-react";
import { forwardRef, useState } from "react";

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; size?: "sm" | "md" };
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = "secondary", size = "md", className, ...p }, ref) {
  return (
    <button
      ref={ref}
      {...p}
      className={clsx(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-8 px-2.5 text-[13px]" : "h-9 px-3.5 text-[14px]",
        variant === "primary" && "bg-ink text-sheet hover:bg-ink/90",
        variant === "secondary" && "bg-sheet text-ink shadow-[0_0_0_1px_var(--rule)] hover:shadow-[0_0_0_1px_var(--ink-faded)]",
        variant === "ghost" && "text-faded hover:bg-rule-soft hover:text-ink",
        variant === "danger" && "text-postmark hover:bg-postmark/10",
        className,
      )}
    />
  );
});

export function Chip({ children, tone = "plain", onRemove, title }: { children: React.ReactNode; tone?: "plain" | "ink" | "green" | "amber" | "red"; onRemove?: () => void; title?: string }) {
  return (
    <span
      title={title}
      className={clsx(
        "inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[12.5px] leading-5",
        tone === "plain" && "bg-rule-soft text-ink",
        tone === "ink" && "bg-ink text-sheet",
        tone === "green" && "bg-verified/12 text-verified",
        tone === "amber" && "bg-amber/12 text-amber",
        tone === "red" && "bg-postmark/10 text-postmark",
      )}
    >
      <span className="truncate">{children}</span>
      {onRemove && (
        <button type="button" onClick={onRemove} className="-mr-1 rounded-full p-0.5 opacity-60 hover:opacity-100" aria-label={`Remove ${typeof children === "string" ? children : "item"}`}>
          <X size={12} />
        </button>
      )}
    </span>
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
    <div className="py-3">
      <div className="mb-1.5 text-[13px] text-faded">{label}</div>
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
          className="min-w-24 flex-1 bg-transparent py-0.5 text-[13px] outline-none placeholder:text-faded/70"
        />
      </div>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium">{label}</span>
      {hint && <span className="ml-1.5 text-[12.5px] text-faded">{hint}</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

export const inputCls =
  "w-full rounded-md bg-sheet px-3 py-2 text-[14px] shadow-[0_0_0_1px_var(--rule)] outline-none transition-shadow focus:shadow-[0_0_0_2px_var(--ink)] placeholder:text-faded/70";

export function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-rule bg-sheet px-1 font-sans text-[11px] text-faded">{children}</kbd>;
}
