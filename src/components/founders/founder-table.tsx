"use client";

import { clsx } from "clsx";
import { ArrowUpRight } from "lucide-react";
import { Chip } from "@/components/ui";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { EMAIL_BADGE, type EmailAvailability } from "@/lib/data";
import { discoveryFit, type Ranked } from "@/lib/score";
import { STAGES, type Stage } from "@/lib/store";
import { Monogram } from "./monogram";

interface Props { groups: Ranked[][]; rankOf: (r: Ranked) => number; stageOf: (id: string) => Stage | undefined; onOpen: (id: string) => void }

const DOT: Record<string, string> = { green: "bg-verified", amber: "bg-amber", plain: "bg-faded/50", red: "bg-postmark" };
const SHORT: Record<EmailAvailability, string> = { "source-confirmed": "Published", "smtp-verified": "Accepted", "catch-all": "Catch-all", inconclusive: "Inconclusive", "pattern-guess": "Guessed", "not-found": "No email", unchecked: "Unchecked" };

export function FitBar({ score, className, label }: { score: number; className?: string; label?: string }) {
  return (
    <span className={clsx("flex items-center gap-2", className)} title={`Company fit ${score} of 100`}>
      <span className="h-1.5 w-full max-w-16 overflow-hidden rounded-full bg-rule-soft" aria-hidden>
        <span className="block h-full rounded-full bg-rose" style={{ width: `${score}%` }} />
      </span>
      <span className="tabular shrink-0 text-right text-[12.5px] text-faded">{score}{label && ` ${label}`}</span>
    </span>
  );
}

function EmailDot({ r }: { r: Ranked }) {
  const status = r.contact?.status ?? "unchecked";
  const badge = EMAIL_BADGE[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-[12.5px] text-faded" title={`${badge.label}. ${badge.help}`}>
      <span className={clsx("size-1.5 rounded-full", DOT[badge.tone])} aria-hidden />
      {SHORT[status]}
    </span>
  );
}

const stageLabel = (s?: Stage) => (s ? STAGES.find((x) => x.id === s)?.label : undefined);

function MoreFounders({ company, rows, stageOf, onOpen }: Pick<Props, "stageOf" | "onOpen"> & { company: string; rows: Ranked[] }) {
  if (!rows.length) return null;
  return (
    <details className="border-t border-rule-soft px-5 py-2 text-[13px] text-faded">
      <summary className="cursor-pointer py-1 hover:text-ink">{rows.length} more at {company}</summary>
      <ul className="mt-1 space-y-1 pb-1">
        {rows.map((row) => {
          const stage = stageLabel(stageOf(row.person.id));
          return <li key={row.person.id}>
            <button type="button" onClick={() => onOpen(row.person.id)} className="flex w-full flex-wrap items-center gap-x-3 rounded-lg px-2 py-2 text-left hover:bg-paper">
              <span className="font-medium text-ink">{row.person.name}</span>
              <span>{row.person.role}</span>
              {stage && <Chip>{stage}</Chip>}
              <span className="ml-auto"><EmailDot r={row} /></span>
            </button>
          </li>;
        })}
      </ul>
    </details>
  );
}

/** The three strongest matches, with the reason they rank there. */
export function BestMatches({ groups, rankOf, stageOf, onOpen }: Props) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
      {groups.map(([r, ...others]) => {
        const top = r.common.signals.find(signal => signal.kind !== "city");
        const reason = top?.detail ?? (r.projectMatch && `${r.projectMatch.projectName} relates to ${r.projectMatch.terms[0]}.`);
        const stage = stageLabel(stageOf(r.person.id));
        return (
          <SpotlightCard key={r.company.id} theme="light" spotlightColor="rgba(212, 42, 102, 0.12)" className="flex w-[82%] shrink-0 snap-start flex-col !rounded-[22px] !border-0 !bg-sheet !p-0 !shadow-panel md:w-auto">
            <button type="button" onClick={() => onOpen(r.person.id)} className="group flex w-full flex-1 flex-col p-5 text-left">
              <span className="flex items-start justify-between gap-3">
                <span className="relative">
                  <Monogram name={r.person.name} size={52} className="!bg-pill" />
                  <span className="absolute -right-1.5 -bottom-1.5 flex size-6 items-center justify-center rounded-full bg-ink text-[11px] font-medium text-white tabular shadow-[0_0_0_3px_var(--sheet)]">{rankOf(r)}</span>
                </span>
                <ArrowUpRight size={18} className="text-faded transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-rose" />
              </span>
              <span className="display mt-4 block text-[20px] leading-tight">{r.person.name}</span>
              <span className="mt-0.5 block text-[13px] text-faded">{r.person.role.replace(/^Co-founder & /, "")}, {r.company.name}</span>
              {reason && <span className="mt-4 block rounded-xl bg-rose-soft/60 px-3 py-2.5 text-[13.5px] leading-snug text-ink">{reason}</span>}
              <span className="mt-auto flex items-center justify-between gap-3 pt-4">
                <FitBar score={discoveryFit(r)} label="fit" className="w-32" />
                {stage ? <Chip>{stage}</Chip> : <EmailDot r={r} />}
              </span>
            </button>
            <MoreFounders company={r.company.name} rows={others} stageOf={stageOf} onOpen={onOpen} />
          </SpotlightCard>
        );
      })}
    </div>
  );
}

/** One ranked row per company, with the remaining founders available on expansion. */
export function FounderList({ groups, rankOf, stageOf, onOpen }: Props) {
  return (
    <ul className="overflow-hidden rounded-[20px] bg-sheet shadow-panel">
      <li aria-hidden className="hidden grid-cols-[2.25rem_minmax(0,1.5fr)_minmax(0,1.2fr)_7.5rem_6.5rem_6rem] gap-4 border-b border-rule-soft px-5 py-2.5 text-[12px] text-faded md:grid">
        <span>#</span><span>Founder</span><span>Match evidence</span><span>Company fit</span><span>Email</span><span>Status</span>
      </li>
      {groups.map(([r, ...others]) => {
        const stage = stageLabel(stageOf(r.person.id));
        return (
          <li key={r.company.id} className="border-b border-rule-soft last:border-0">
            <button
              type="button"
              onClick={() => onOpen(r.person.id)}
              className="grid w-full grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-paper focus-visible:bg-paper focus-visible:outline-none md:grid-cols-[2.25rem_minmax(0,1.5fr)_minmax(0,1.2fr)_7.5rem_6.5rem_6rem] md:gap-4 md:px-5"
            >
              <span className="tabular text-[13px] text-faded">{rankOf(r)}</span>
              <span className="flex min-w-0 items-center gap-3">
                <Monogram name={r.person.name} />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-medium">{r.person.name}</span>
                  <span className="block truncate text-[12.5px] text-faded">{r.person.role.replace(/^Co-founder & /, "")}, {r.company.name}</span>
                </span>
              </span>
              <span className="col-start-2 flex min-w-0 flex-wrap items-center gap-1.5 md:col-start-auto">
                {r.common.signals.slice(0, 2).map((s) => (
                  <Chip key={s.label} tone={s.kind === "city" ? "plain" : "ink"} title={s.detail}>{s.label}</Chip>
                ))}
                {r.common.signals.length > 2 && <span className="text-[12px] text-faded">+{r.common.signals.length - 2}</span>}
                {r.projectMatch && <Chip tone="plain" title={r.projectMatch.detail}>{r.projectMatch.projectName}</Chip>}
                <span className="flex items-center gap-3 md:hidden">
                  <EmailDot r={r} />
                  {stage && <Chip>{stage}</Chip>}
                </span>
              </span>
              <FitBar score={discoveryFit(r)} className="hidden md:flex" />
              <span className="hidden md:block"><EmailDot r={r} /></span>
              <span className="hidden text-[12.5px] md:block">{stage && <Chip>{stage}</Chip>}</span>
            </button>
            <MoreFounders company={r.company.name} rows={others} stageOf={stageOf} onOpen={onOpen} />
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
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-[22px] bg-rule-soft/70 motion-reduce:animate-none" />
        ))}
      </div>
      <div className="mt-6 space-y-2 rounded-[20px] bg-sheet p-4 shadow-panel">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-lg bg-rule-soft/70 motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}
