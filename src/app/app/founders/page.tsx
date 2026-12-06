"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ListChecks, Search, SlidersHorizontal } from "lucide-react";
import { clsx } from "clsx";
import { PageHeader } from "@/components/shell";
import { Button, Chip } from "@/components/ui";
import { FounderDrawer } from "@/components/founder-drawer";
import { EMAIL_BADGE, companies, contacts, facts, people } from "@/lib/data";
import { rankFounders, type Ranked } from "@/lib/score";
import { STAGES, useStore } from "@/lib/store";
import { useQueue } from "@/lib/queue";
import { tagLabel } from "@/lib/taxonomy";
import type { EmailStatus } from "@/lib/types";

const ALL_SECTORS = [...new Set(companies.flatMap((c) => c.sectorTags))].sort();
const ALL_STAGES = ["pre-seed", "seed", "series-a", "series-b", "later"] as const;
const ALL_CITIES = [...new Set(companies.map((c) => c.city.split(" / ")[0]))].sort();

interface Filters { q: string; sector: string; stage: string; city: string; hiring: boolean; connectedOnly: boolean; email: "" | EmailStatus }
const NO_FILTERS: Filters = { q: "", sector: "", stage: "", city: "", hiring: false, connectedOnly: false, email: "" };

export default function FoundersPage() {
  const { state, ready, update } = useStore();
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const { queue, start } = useQueue();

  const ranked = useMemo(
    () => (state.confirmed ? rankFounders(state.profile, people, companies, facts, contacts, new Set(state.dismissed)) : []),
    [state.confirmed, state.profile, state.dismissed],
  );

  const rows = ranked.filter((r) => {
    const q = filters.q.trim().toLowerCase();
    if (q && !`${r.person.name} ${r.company.name} ${r.company.sectorTags.join(" ")}`.toLowerCase().includes(q)) return false;
    if (filters.sector && !r.company.sectorTags.includes(filters.sector)) return false;
    if (filters.stage && r.company.stage !== filters.stage) return false;
    if (filters.city && !r.company.city.includes(filters.city)) return false;
    if (filters.hiring && !r.company.hiring) return false;
    if (filters.connectedOnly && !r.common.signals.some((s) => s.kind !== "city")) return false;
    if (filters.email && r.contact?.status !== filters.email) return false;
    return true;
  });
  const open = ranked.find((r) => r.person.id === openId) ?? null;
  const active = Object.entries(filters).filter(([k, v]) => k !== "q" && v).length;

  if (!ready) return <SkeletonTable />;
  if (!state.confirmed)
    return (
      <div>
        <PageHeader title="Founders" />
        <div className="px-4 py-16 text-center md:px-8">
          <p className="text-[15px]">Confirm your background first, and founders will be ranked by what you share with them.</p>
          <div className="mt-4 flex justify-center gap-2">
            <Link href="/app/background"><Button variant="primary">Add your background</Button></Link>
            <Link href="/app/background?sample=riya"><Button>Try the sample student</Button></Link>
          </div>
        </div>
      </div>
    );

  const connected = ranked.filter((r) => r.common.signals.some((s) => s.kind !== "city")).length;

  return (
    <div>
      <PageHeader
        title={`${ranked.length} founders ranked for you`}
        sub={
          <>
            {connected} share a college, employer, community or hometown with you. Click a row to see why.
            {state.dismissed.length > 0 && (
              <>
                {" "}
                {state.dismissed.length} hidden as not interested.{" "}
                <button type="button" className="underline decoration-rule underline-offset-2 hover:text-ink" onClick={() => update((s) => ({ ...s, dismissed: [] }))}>
                  Show them again
                </button>
              </>
            )}
          </>
        }
      >
        <label className="relative">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-faded" />
          <input
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            placeholder="Search founders or companies"
            aria-label="Search founders or companies"
            className="h-9 w-full rounded-md bg-sheet pr-3 pl-8 text-[14px] shadow-[0_0_0_1px_var(--rule)] outline-none focus:shadow-[0_0_0_2px_var(--ink)] sm:w-64"
          />
        </label>
        {(() => {
          const next = rows.filter((r) => !state.drafts[r.person.id]).slice(0, 10).map((r) => r.person.id);
          return next.length > 0 ? (
            <Button onClick={() => start(next)} disabled={queue.running} title="Writes a first draft for each, one at a time, then you review them with J and K">
              <ListChecks size={15} /> Draft top {next.length}
            </Button>
          ) : null;
        })()}
        <Button onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
          <SlidersHorizontal size={15} /> Filters{active ? ` (${active})` : ""}
        </Button>
      </PageHeader>

      {showFilters && (
        <div className="flex flex-wrap items-center gap-2 border-b border-rule bg-sheet/50 px-4 py-3 md:px-8">
          <Select label="Sector" value={filters.sector} onChange={(v) => setFilters({ ...filters, sector: v })} options={ALL_SECTORS.map((s) => [s, tagLabel(s)])} />
          <Select label="Stage" value={filters.stage} onChange={(v) => setFilters({ ...filters, stage: v })} options={ALL_STAGES.map((s) => [s, s])} />
          <Select label="City" value={filters.city} onChange={(v) => setFilters({ ...filters, city: v })} options={ALL_CITIES.map((s) => [s, s])} />
          <Select label="Email" value={filters.email} onChange={(v) => setFilters({ ...filters, email: v as EmailStatus | "" })} options={Object.entries(EMAIL_BADGE).map(([k, b]) => [k, b.label])} />
          <Toggle on={filters.hiring} onClick={() => setFilters({ ...filters, hiring: !filters.hiring })}>Hiring</Toggle>
          <Toggle on={filters.connectedOnly} onClick={() => setFilters({ ...filters, connectedOnly: !filters.connectedOnly })}>Shared ground only</Toggle>
          {active > 0 && <Button variant="ghost" size="sm" onClick={() => setFilters({ ...NO_FILTERS, q: filters.q })}>Clear</Button>}
        </div>
      )}

      {rows.length === 0 ? (
        <p className="px-4 py-16 text-center text-faded md:px-8">No founders match these filters. Clear a filter to see more.</p>
      ) : (
        <>
          {/* Desktop table */}
          <table className="hidden w-full text-[13px] md:table">
            <thead>
              <tr className="border-b border-rule text-left text-[12px] text-faded">
                <th className="w-12 py-2 pl-8 font-normal">#</th>
                <th className="py-2 font-normal">Founder</th>
                <th className="py-2 font-normal">Company</th>
                <th className="py-2 font-normal">Connection</th>
                <th className="w-28 py-2 font-normal">Fit</th>
                <th className="py-2 font-normal">Email</th>
                <th className="w-28 py-2 pr-8 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Row key={r.person.id} r={r} rank={ranked.indexOf(r) + 1} onOpen={() => setOpenId(r.person.id)} stage={state.pipeline[r.person.id]?.stage} />
              ))}
            </tbody>
          </table>

          {/* Mobile list */}
          <ul className="divide-y divide-rule md:hidden">
            {rows.map((r) => {
              const top = r.common.signals[0];
              const badge = EMAIL_BADGE[r.contact?.status ?? "not-found"];
              return (
                <li key={r.person.id}>
                  <button className="flex w-full items-start gap-3 px-4 py-3 text-left active:bg-sheet" onClick={() => setOpenId(r.person.id)}>
                    <span className="tabular w-5 pt-0.5 text-[12px] text-faded">{ranked.indexOf(r) + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{r.person.name}</span>
                      <span className="block text-[13px] text-faded">{r.person.role.replace(/^Co-founder & /, "")}, {r.company.name}</span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        {top && <Chip tone="ink">{top.label}</Chip>}
                        <Chip tone={badge.tone}>{badge.label}</Chip>
                      </span>
                    </span>
                    <span className="tabular text-[13px] text-faded">fit {r.fit.score}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <FounderDrawer row={open} onClose={() => setOpenId(null)} />
    </div>
  );
}

function Row({ r, rank, onOpen, stage }: { r: Ranked; rank: number; onOpen: () => void; stage?: string }) {
  const top = r.common.signals[0];
  const extra = r.common.signals.length - 1;
  const badge = EMAIL_BADGE[r.contact?.status ?? "not-found"];
  return (
    <tr
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onOpen())}
      className="cursor-pointer border-b border-rule-soft transition-colors duration-100 hover:bg-sheet focus-visible:bg-sheet focus-visible:outline-none"
    >
      <td className="tabular py-2.5 pl-8 text-faded">{rank}</td>
      <td className="py-2.5">
        <div className="font-medium">{r.person.name}</div>
        <div className="text-[12px] text-faded">{r.person.role}</div>
      </td>
      <td className="py-2.5">
        <div>{r.company.name}</div>
        <div className="text-[12px] text-faded">{r.company.city}{r.company.lastFunding ? `, ${r.company.lastFunding.round}` : ""}</div>
      </td>
      <td className="py-2.5">
        {top ? (
          <span className="inline-flex items-center gap-1.5">
            <Chip tone={top.kind === "city" ? "plain" : "ink"} title={top.detail}>{top.label}</Chip>
            {extra > 0 && <span className="text-[12px] text-faded">+{extra}</span>}
          </span>
        ) : (
          <span className="text-faded">None found</span>
        )}
      </td>
      <td className="py-2.5">
        <span className="flex items-center gap-2">
          <span className="tabular w-6 text-right">{r.fit.score}</span>
          <span className="h-1 w-14 overflow-hidden rounded-full bg-rule-soft" aria-hidden>
            <span className="block h-full rounded-full bg-ink" style={{ width: `${r.fit.score}%` }} />
          </span>
        </span>
      </td>
      <td className="py-2.5">
        <Chip tone={badge.tone} title={badge.help}>{badge.label}</Chip>
      </td>
      <td className="py-2.5 pr-8 text-[12px] text-faded">{stage ? STAGES.find((s) => s.id === stage)?.label : ""}</td>
    </tr>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className={clsx("h-8 rounded-md bg-sheet px-2 text-[13px] shadow-[0_0_0_1px_var(--rule)] outline-none", value ? "text-ink" : "text-faded")}
    >
      <option value="">{label}: any</option>
      {options.map(([v, l]) => (
        <option key={v} value={v}>{l}</option>
      ))}
    </select>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={clsx("h-8 rounded-md px-2.5 text-[13px]", on ? "bg-ink text-sheet" : "bg-sheet text-faded shadow-[0_0_0_1px_var(--rule)] hover:text-ink")}>
      {children}
    </button>
  );
}

function SkeletonTable() {
  return (
    <div className="px-4 py-6 md:px-8" aria-busy="true" aria-label="Ranking founders">
      <div className="h-7 w-64 animate-pulse rounded bg-rule-soft motion-reduce:animate-none" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-10 animate-pulse rounded bg-rule-soft/70 motion-reduce:animate-none" />
        ))}
      </div>
    </div>
  );
}
