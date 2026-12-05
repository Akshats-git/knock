"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, PenLine } from "lucide-react";
import { clsx } from "clsx";
import { PageHeader } from "@/components/shell";
import { Button, Chip } from "@/components/ui";
import { companyById, contacts, facts, personById } from "@/lib/data";
import { commonGround } from "@/lib/score";
import { STAGES, useStore, type PipelineItem, type Stage } from "@/lib/store";

const REPLIED: Stage[] = ["replied", "call", "closed"];
const SENT: Stage[] = ["sent", ...REPLIED];

export default function PipelinePage() {
  const { state, ready, setStage, update } = useStore();
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const items = Object.entries(state.pipeline);

  const hookOf = useMemo(() => {
    const m = new Map<string, string>();
    for (const [id] of items) {
      const d = state.drafts[id];
      const p = personById.get(id);
      if (!p || !d) continue;
      const sig = commonGround(state.profile, p, companyById.get(p.companyId)!, facts).signals.find((s) => s.label === d?.hook);
      m.set(id, sig ? { college: "Alumni", employer: "Ex-colleague", community: "Community", hometown: "Hometown", city: "City" }[sig.kind] : "What I built");
    }
    return m;
  }, [items, state.drafts, state.profile]);

  if (!ready) return null;

  const sent = items.filter(([, v]) => SENT.includes(v.stage)).length;
  const replied = items.filter(([, v]) => REPLIED.includes(v.stage)).length;
  const byHook = new Map<string, { sent: number; replied: number }>();
  for (const [id, v] of items) {
    if (!SENT.includes(v.stage)) continue;
    const h = hookOf.get(id) ?? "What I built";
    const cur = byHook.get(h) ?? { sent: 0, replied: 0 };
    byHook.set(h, { sent: cur.sent + 1, replied: cur.replied + (REPLIED.includes(v.stage) ? 1 : 0) });
  }
  const dueToday = items.filter(([, v]) => v.stage === "sent" && dueLabel(v)?.overdue).length;

  function exportCsv() {
    const rows = [["founder", "company", "stage", "hook", "sent_at", "day4_followup", "day9_followup", "notes", "email_status"]];
    for (const [id, v] of items) {
      const p = personById.get(id)!;
      rows.push([p.name, companyById.get(p.companyId)!.name, v.stage, hookOf.get(id) ?? "", v.sentAt ?? "", v.followups?.day4 ?? "", v.followups?.day9 ?? "", v.notes, contacts.find((c) => c.personId === id)?.status ?? ""]);
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "knock-pipeline.csv";
    a.click();
  }

  return (
    <div>
      <PageHeader
        title="Pipeline"
        sub={items.length ? `${sent} sent, ${replied} replied${sent ? ` (${Math.round((replied / sent) * 100)}% reply rate)` : ""}${dueToday ? `. ${dueToday} follow-up${dueToday > 1 ? "s" : ""} due.` : "."}` : undefined}
      >
        {items.length > 0 && (
          <Button onClick={exportCsv}>
            <Download size={15} /> Export CSV
          </Button>
        )}
      </PageHeader>

      {items.length === 0 ? (
        <div className="px-4 py-16 text-center md:px-8">
          <p className="text-[15px]">Nothing here yet. Shortlist or draft a founder and they appear on this board.</p>
          <Link href="/app/founders" className="mt-4 inline-block"><Button variant="primary">See ranked founders</Button></Link>
        </div>
      ) : (
        <>
          <div className="flex snap-x gap-3 overflow-x-auto px-4 py-5 md:px-8">
            {STAGES.map((col) => {
              const cards = items.filter(([, v]) => v.stage === col.id);
              return (
                <section
                  key={col.id}
                  aria-label={col.label}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setOver(col.id);
                  }}
                  onDragLeave={() => setOver(null)}
                  onDrop={() => {
                    if (dragging && state.pipeline[dragging]?.stage !== col.id) setStage(dragging, col.id);
                    setDragging(null);
                    setOver(null);
                  }}
                  className={clsx("flex w-[260px] shrink-0 snap-start flex-col rounded-lg p-2 transition-colors duration-150 xl:w-auto xl:min-w-[176px] xl:flex-1", over === col.id ? "bg-rule-soft" : "bg-paper")}
                >
                  <h2 className="flex items-center justify-between px-1 pb-2 text-[13px] font-semibold">
                    {col.label}
                    <span className="tabular font-normal text-faded">{cards.length}</span>
                  </h2>
                  <div className="flex min-h-24 flex-col gap-2">
                    {cards.map(([id, v]) => (
                      <Card
                        key={id}
                        id={id}
                        item={v}
                        hook={hookOf.get(id)}
                        onDragStart={() => setDragging(id)}
                        onMove={(s) => setStage(id, s)}
                        onNotes={(notes) => update((st) => ({ ...st, pipeline: { ...st.pipeline, [id]: { ...st.pipeline[id], notes } } }))}
                      />
                    ))}
                    {cards.length === 0 && <p className="rounded-md border border-dashed border-rule px-2 py-4 text-center text-[12px] text-faded">Drag a card here</p>}
                  </div>
                </section>
              );
            })}
          </div>

          {byHook.size > 0 && (
            <section className="mx-4 mb-8 max-w-md rounded-lg bg-sheet p-4 shadow-[0_0_0_1px_var(--rule)] md:mx-8">
              <h2 className="text-[13px] font-semibold">Replies by hook</h2>
              <table className="mt-2 w-full text-[13px]">
                <thead>
                  <tr className="text-left text-[12px] text-faded">
                    <th className="py-1 font-normal">Hook</th>
                    <th className="py-1 text-right font-normal">Sent</th>
                    <th className="py-1 text-right font-normal">Replied</th>
                    <th className="w-28 py-1 pl-3 font-normal">Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {[...byHook.entries()].map(([h, v]) => (
                    <tr key={h} className="border-t border-rule-soft">
                      <td className="py-1.5">{h}</td>
                      <td className="tabular py-1.5 text-right">{v.sent}</td>
                      <td className="tabular py-1.5 text-right">{v.replied}</td>
                      <td className="py-1.5 pl-3">
                        <span className="flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-rule-soft">
                            <span className="block h-full bg-verified" style={{ width: `${(v.replied / v.sent) * 100}%` }} />
                          </span>
                          <span className="tabular w-8 text-right text-faded">{Math.round((v.replied / v.sent) * 100)}%</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function dueLabel(v: PipelineItem): { text: string; overdue: boolean; which: "day4" | "day9" } | null {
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

function Card({ id, item, hook, onDragStart, onMove, onNotes }: { id: string; item: PipelineItem; hook?: string; onDragStart: () => void; onMove: (s: Stage) => void; onNotes: (n: string) => void }) {
  const p = personById.get(id);
  const [open, setOpen] = useState(false);
  if (!p) return null;
  const c = companyById.get(p.companyId)!;
  const due = dueLabel(item);
  const last = item.events.at(-1);
  return (
    <article draggable onDragStart={onDragStart} className="cursor-grab rounded-md bg-sheet p-2.5 shadow-[0_0_0_1px_var(--rule)] active:cursor-grabbing">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-[13.5px] font-medium">{p.name}</div>
          <div className="truncate text-[12px] text-faded">{c.name}</div>
        </div>
        <Link href={`/app/draft/${id}`} className="rounded p-1 text-faded hover:bg-rule-soft hover:text-ink" aria-label={`Open draft for ${p.name}`}>
          <PenLine size={14} />
        </Link>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {hook && <Chip>{hook}</Chip>}
        {due && (
          <Link href={`/app/draft/${id}`}>
            <Chip tone={due.overdue ? "red" : "amber"}>{due.text}</Chip>
          </Link>
        )}
      </div>
      {last && <p className="mt-2 text-[11.5px] text-faded">{last.what}, {new Date(last.at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>}
      <div className="mt-2 flex items-center gap-1.5">
        <select
          value={item.stage}
          onChange={(e) => onMove(e.target.value as Stage)}
          aria-label={`Status for ${p.name}`}
          className="h-7 flex-1 rounded bg-paper px-1.5 text-[12px] outline-none"
        >
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
        <button type="button" onClick={() => setOpen((v) => !v)} className="h-7 rounded px-2 text-[12px] text-faded hover:bg-rule-soft hover:text-ink" aria-expanded={open}>
          {item.notes ? "Notes" : "Add note"}
        </button>
      </div>
      {open && (
        <textarea
          autoFocus
          value={item.notes}
          onChange={(e) => onNotes(e.target.value)}
          placeholder="Replied asking for my GitHub. Call on Friday."
          className="mt-2 block h-20 w-full resize-none rounded bg-paper p-2 text-[12.5px] outline-none"
          aria-label={`Notes for ${p.name}`}
        />
      )}
      {!open && item.notes && <p className="mt-1.5 line-clamp-2 text-[12px] text-ink/80">{item.notes}</p>}
    </article>
  );
}
