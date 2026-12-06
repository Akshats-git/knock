"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { clsx } from "clsx";
import { PageHeader } from "@/components/app-shell/page-header";
import { Button, buttonCls } from "@/components/ui";
import { HookStats } from "@/components/pipeline/hook-stats";
import { PipelineCard } from "@/components/pipeline/pipeline-card";
import { companyById, contacts, facts, personById } from "@/lib/data";
import { dueLabel, pipelineCsv } from "@/lib/pipeline";
import { commonGround } from "@/lib/score";
import { STAGES, useStore, type Stage } from "@/lib/store";

const REPLIED: Stage[] = ["replied", "call", "closed"];
const SENT: Stage[] = ["sent", ...REPLIED];

export default function PipelinePage() {
  const { state, ready, setStage, update } = useStore();
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const items = useMemo(() => Object.entries(state.pipeline).filter(([id]) => personById.has(id)), [state.pipeline]);

  const hookOf = useMemo(() => {
    const m = new Map<string, string>();
    for (const [id] of items) {
      const d = state.drafts[id];
      const p = personById.get(id);
      if (!p || !d) continue;
      if (d.profileRevision !== state.profileRevision && d.hook) {
        m.set(id, d.hook);
        continue;
      }
      const sig = commonGround(state.profile, p, companyById.get(p.companyId)!, facts).signals.find((s) => s.label === d.hook);
      m.set(id, sig ? { college: "Alumni", employer: "Ex-colleague", community: "Community", hometown: "Hometown", city: "City" }[sig.kind] : "What I built");
    }
    return m;
  }, [items, state.drafts, state.profile, state.profileRevision]);

  if (!ready) return null;

  const sent = items.filter(([, v]) => SENT.includes(v.stage)).length;
  const replied = items.filter(([, v]) => REPLIED.includes(v.stage)).length;
  const byHook = new Map<string, { sent: number; replied: number }>();
  for (const [id, v] of items) {
    if (!SENT.includes(v.stage)) continue;
    const h = hookOf.get(id) ?? "No recorded hook";
    const cur = byHook.get(h) ?? { sent: 0, replied: 0 };
    byHook.set(h, { sent: cur.sent + 1, replied: cur.replied + (REPLIED.includes(v.stage) ? 1 : 0) });
  }
  const dueToday = items.filter(([, v]) => v.stage === "sent" && dueLabel(v)?.overdue).length;

  function exportCsv() {
    const rows = [["founder", "company", "stage", "hook", "sent_at", "day4_followup", "day9_followup", "notes", "email_status", "day4_sent_at", "day9_sent_at"]];
    for (const [id, v] of items) {
      const p = personById.get(id)!;
      rows.push([p.name, companyById.get(p.companyId)!.name, v.stage, hookOf.get(id) ?? "", v.sentAt ?? "", v.followups?.day4 ?? "", v.followups?.day9 ?? "", v.notes, contacts.find((c) => c.personId === id)?.status ?? "", v.followupsSent?.day4 ?? "", v.followupsSent?.day9 ?? ""]);
    }
    const csv = pipelineCsv(rows);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "knock-pipeline.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <div className="mx-auto max-w-[1440px] pb-16">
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
        <div className="mx-4 rounded-xl bg-sheet px-6 py-16 text-center shadow-panel md:mx-10">
          <p className="display mx-auto max-w-[24ch] text-[26px]">Shortlist or draft a founder, and they appear on this board.</p>
          <Link href="/app/founders" className={buttonCls("primary", "md", "mt-7")}>See ranked founders</Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 px-4 pb-6 md:snap-x md:flex-row md:overflow-x-auto md:px-10">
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
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragging && state.pipeline[dragging]?.stage !== col.id) setStage(dragging, col.id);
                    setDragging(null);
                    setOver(null);
                  }}
                  className={clsx("flex w-full shrink-0 snap-start flex-col rounded-2xl p-2.5 md:w-[264px] transition-colors duration-150 xl:w-auto xl:min-w-[180px] xl:flex-1", over === col.id ? "bg-inland" : "bg-rule-soft/60")}
                >
                  <h2 className="flex items-center justify-between px-1.5 pt-0.5 pb-2.5 text-[13px] font-semibold">
                    {col.label}
                    <span className="tabular font-normal text-faded">{cards.length}</span>
                  </h2>
                  <div className="flex flex-col gap-2 md:min-h-24">
                    {cards.map(([id, v]) => (
                      <PipelineCard
                        key={id}
                        id={id}
                        item={v}
                        hook={hookOf.get(id)}
                        onDragStart={() => setDragging(id)}
                        onDragEnd={() => { setDragging(null); setOver(null); }}
                        onMove={(s) => setStage(id, s)}
                        onNotes={(notes) => update((st) => ({ ...st, pipeline: { ...st.pipeline, [id]: { ...st.pipeline[id], notes } } }))}
                      />
                    ))}
                    {cards.length === 0 && <p className="hidden rounded-xl border border-dashed border-rule px-2 py-5 text-center text-[12px] text-faded md:block">Drag a card here</p>}
                  </div>
                </section>
              );
            })}
          </div>

          {byHook.size > 0 && <HookStats rows={[...byHook.entries()]} />}
        </>
      )}
    </div>
  );
}

