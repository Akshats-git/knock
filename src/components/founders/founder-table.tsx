"use client";

import { Chip } from "@/components/ui";
import { EMAIL_BADGE } from "@/lib/data";
import type { Ranked } from "@/lib/score";
import { STAGES, type Stage } from "@/lib/store";
import { Monogram } from "./monogram";

interface Props { rows: Ranked[]; rankOf: (r: Ranked) => number; stageOf: (id: string) => Stage | undefined; onOpen: (id: string) => void }

export function FitBar({ score }: { score: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="h-1 w-14 overflow-hidden rounded-full bg-rule-soft" aria-hidden>
        <span className="block h-full rounded-full bg-cobalt" style={{ width: `${score}%` }} />
      </span>
      <span className="tabular w-6 text-right text-[12.5px] text-faded">{score}</span>
    </span>
  );
}

export function FounderTable({ rows, rankOf, stageOf, onOpen }: Props) {
  return (
    <div className="hidden overflow-hidden rounded-xl bg-sheet shadow-panel md:block">
      <table className="w-full text-[13.5px]">
        <thead>
          <tr className="border-b border-rule-soft text-left text-[12px] text-faded">
            <th className="w-14 py-3 pl-5 font-normal">Rank</th>
            <th className="py-3 font-normal">Founder</th>
            <th className="py-3 font-normal">Company</th>
            <th className="py-3 font-normal">Shared ground</th>
            <th className="w-28 py-3 font-normal">Company fit</th>
            <th className="py-3 font-normal">Email</th>
            <th className="w-28 py-3 pr-5 font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const top = r.common.signals[0];
            const extra = r.common.signals.length - 1;
            const badge = EMAIL_BADGE[r.contact?.status ?? "not-found"];
            const stage = stageOf(r.person.id);
            return (
              <tr
                key={r.person.id}
                tabIndex={0}
                onClick={() => onOpen(r.person.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen(r.person.id))}
                className="group cursor-pointer border-b border-rule-soft transition-colors duration-100 last:border-0 hover:bg-paper/70 focus-visible:bg-paper focus-visible:outline-none"
              >
                <td className="tabular py-3 pl-5 text-faded">{rankOf(r)}</td>
                <td className="py-3">
                  <span className="flex items-center gap-3">
                    <Monogram name={r.person.name} />
                    <span className="min-w-0">
                      <span className="block font-medium">{r.person.name}</span>
                      <span className="block text-[12.5px] text-faded">{r.person.role}</span>
                    </span>
                  </span>
                </td>
                <td className="py-3">
                  <div>{r.company.name}</div>
                  <div className="text-[12.5px] text-faded">{r.company.city}{r.company.lastFunding ? `, ${r.company.lastFunding.round}` : ""}</div>
                </td>
                <td className="py-3">
                  {top ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Chip tone={top.kind === "city" ? "plain" : "ink"} title={top.detail}>{top.label}</Chip>
                      {extra > 0 && <span className="text-[12px] text-faded">+{extra}</span>}
                    </span>
                  ) : (
                    <span className="text-[12.5px] text-faded">None found</span>
                  )}
                </td>
                <td className="py-3"><FitBar score={r.fit.score} /></td>
                <td className="py-3"><Chip tone={badge.tone === "plain" ? "outline" : badge.tone} title={badge.help}>{badge.label}</Chip></td>
                <td className="py-3 pr-5 text-[12.5px] text-faded">{stage ? STAGES.find((s) => s.id === stage)?.label : ""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function FounderList({ rows, rankOf, onOpen }: Omit<Props, "stageOf">) {
  return (
    <ul className="divide-y divide-rule-soft overflow-hidden rounded-xl bg-sheet shadow-panel md:hidden">
      {rows.map((r) => {
        const top = r.common.signals[0];
        const badge = EMAIL_BADGE[r.contact?.status ?? "not-found"];
        return (
          <li key={r.person.id}>
            <button className="flex w-full items-start gap-3 px-4 py-3.5 text-left active:bg-paper" onClick={() => onOpen(r.person.id)}>
              <Monogram name={r.person.name} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-medium">{r.person.name}</span>
                  <span className="tabular shrink-0 text-[12px] text-faded">#{rankOf(r)}</span>
                </span>
                <span className="block truncate text-[13px] text-faded">{r.person.role.replace(/^Co-founder & /, "")}, {r.company.name}</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {top && <Chip tone={top.kind === "city" ? "plain" : "ink"}>{top.label}</Chip>}
                  <Chip tone={badge.tone === "plain" ? "outline" : badge.tone}>{badge.label}</Chip>
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function TableSkeleton() {
  return (
    <div className="px-4 py-10 md:px-10" aria-busy="true" aria-label="Ranking founders">
      <div className="h-9 w-72 animate-pulse rounded-lg bg-rule-soft motion-reduce:animate-none" />
      <div className="mt-8 space-y-2 rounded-xl bg-sheet p-4 shadow-panel">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-lg bg-rule-soft/70 motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}
