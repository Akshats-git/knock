"use client";

import Link from "next/link";
import { useState } from "react";
import { PenLine } from "lucide-react";
import { Chip } from "@/components/ui";
import { Monogram } from "@/components/founders/monogram";
import { companyById, personById } from "@/lib/data";
import type { PipelineItem } from "@/lib/store";

import { dueLabel } from "@/lib/pipeline";

export function PipelineCard({ id, item, hook, onDragStart, onDragEnd, onMove, onNotes }: { id: string; item: PipelineItem; hook?: string; onDragStart: () => void; onDragEnd: () => void; onMove: () => void; onNotes: (n: string) => void }) {
  const p = personById.get(id);
  const [open, setOpen] = useState(false);
  if (!p) return null;
  const c = companyById.get(p.companyId)!;
  const due = dueLabel(item);
  return (
    <article
      id={`pipeline-${id}`}
      tabIndex={-1}
      aria-label={p.name}
      draggable
      onDragStart={(e) => {
        if (e.target !== e.currentTarget) { e.preventDefault(); return; }
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className="cursor-grab rounded-xl bg-sheet p-3 shadow-panel transition-shadow duration-150 hover:shadow-lift active:cursor-grabbing pointer-coarse:cursor-auto"
    >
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
      {(hook || due) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {hook && <Chip>{hook}</Chip>}
          {due && <Link href={`/app/draft/${id}?kind=${due.which === "day4" ? "followup1" : "followup2"}`}><Chip tone={due.overdue ? "red" : "amber"}>{due.text}</Chip></Link>}
        </div>
      )}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => setOpen((v) => !v)} className="h-7 rounded-full px-2.5 text-[12px] text-faded hover:bg-rule-soft hover:text-ink" aria-expanded={open}>
          {item.notes ? "Notes" : "Add note"}
        </button>
        <button type="button" onClick={onMove} aria-haspopup="dialog" aria-label={`Move ${p.name}`} className="sr-only h-7 rounded-full px-2.5 text-[12px] text-faded hover:bg-rule-soft hover:text-ink focus-visible:not-sr-only pointer-coarse:not-sr-only">
          Move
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
