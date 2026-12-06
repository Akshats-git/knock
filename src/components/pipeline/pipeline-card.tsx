"use client";

import Link from "next/link";
import { useState } from "react";
import { PenLine } from "lucide-react";
import { Chip } from "@/components/ui";
import { Monogram } from "@/components/founders/monogram";
import { companyById, personById } from "@/lib/data";
import { STAGES, type PipelineItem, type Stage } from "@/lib/store";

export function dueLabel(v: PipelineItem): { text: string; overdue: boolean; which: "day4" | "day9" } | null {
  if (v.stage !== "sent" || !v.followups) return null;
  const now = Date.now();
  for (const which of ["day4", "day9"] as const) {
    const at = v.followups[which];
    if (!at) continue;
    const t = new Date(at).getTime();
    const days = Math.ceil((t - now) / 86400000);
    if (which === "day9" || days >= -2) {
      return { text: days <= 0 ? `${which === "day4" ? "Day 4" : "Day 9"} follow-up due` : `${which === "day4" ? "Day 4" : "Day 9"} follow-up in ${days} day${days > 1 ? "s" : ""}`, overdue: days <= 0, which };
    }
  }
  return null;
}

export function PipelineCard({ id, item, hook, onDragStart, onMove, onNotes }: { id: string; item: PipelineItem; hook?: string; onDragStart: () => void; onMove: (s: Stage) => void; onNotes: (n: string) => void }) {
  const p = personById.get(id);
  const [open, setOpen] = useState(false);
  if (!p) return null;
  const c = companyById.get(p.companyId)!;
  const due = dueLabel(item);
  const last = item.events.at(-1);
  return (
    <article draggable onDragStart={onDragStart} className="cursor-grab rounded-xl bg-sheet p-3 shadow-panel transition-shadow duration-150 hover:shadow-lift active:cursor-grabbing">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Monogram name={p.name} size={30} />
          <div className="min-w-0">
            <div className="text-[13.5px] leading-snug font-medium">{p.name}</div>
            <div className="truncate text-[12px] text-faded">{c.name}</div>
          </div>
        </div>
        <Link href={`/app/draft/${id}`} className="rounded-full p-1.5 text-faded hover:bg-rule-soft hover:text-ink" aria-label={`Open draft for ${p.name}`}>
          <PenLine size={14} />
        </Link>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {hook && <Chip>{hook}</Chip>}
        {due && (
          <Link href={`/app/draft/${id}`} className="flex min-w-0 max-w-full">
            <Chip tone={due.overdue ? "red" : "amber"}>{due.text}</Chip>
          </Link>
        )}
      </div>
      {last && <p className="mt-2 text-[11.5px] text-faded">{last.what}, {new Date(last.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <select
          value={item.stage}
          onChange={(e) => onMove(e.target.value as Stage)}
          aria-label={`Status for ${p.name}`}
          className="h-7 w-full rounded-full bg-paper px-2.5 text-[12px] outline-none"
        >
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
        <button type="button" onClick={() => setOpen((v) => !v)} className="h-7 rounded-full px-2.5 text-[12px] text-faded hover:bg-rule-soft hover:text-ink" aria-expanded={open}>
          {item.notes ? "Notes" : "Add note"}
        </button>
      </div>
      {open && (
        <textarea
          autoFocus
          value={item.notes}
          onChange={(e) => onNotes(e.target.value)}
          placeholder="Replied asking for my GitHub. Call on Friday."
          className="mt-2 block h-20 w-full resize-none rounded-lg bg-paper p-2.5 text-[12.5px] outline-none focus:shadow-[inset_0_0_0_1px_var(--rule)]"
          aria-label={`Notes for ${p.name}`}
        />
      )}
      {!open && item.notes && <p className="mt-1.5 line-clamp-2 text-[12px] text-ink/80">{item.notes}</p>}
    </article>
  );
}
