"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ListChecks, Search, SlidersHorizontal } from "lucide-react";
import { PageHeader } from "@/components/app-shell/page-header";
import { Button, buttonCls } from "@/components/ui";
import CountUp from "@/components/reactbits/CountUp";
import Magnet from "@/components/reactbits/Magnet";
import { FounderDrawer } from "@/components/founders/founder-drawer";
import { FilterBar, NO_FILTERS, activeCount, filtersFromQuery, type Filters } from "@/components/founders/filters";
import { FounderList, FounderTable, TableSkeleton } from "@/components/founders/founder-table";
import { companies, contacts, facts, people } from "@/lib/data";
import { rankFounders, type Ranked } from "@/lib/score";
import { useStore } from "@/lib/store";
import { useQueue } from "@/lib/queue";

export default function FoundersPage() {
  const { state, ready, update } = useStore();
  const params = useSearchParams();
  const filters = filtersFromQuery(params);
  function setFilters(next: Filters) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(next)) {
      if (value) url.searchParams.set(key, value === true ? "1" : value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
  }
  const [openId, setOpenId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const { queue, start } = useQueue();

  const ranked = useMemo(
    () => (state.confirmed ? rankFounders(state.profile, people, companies, facts, contacts, new Set(state.dismissed)) : []),
    [state.confirmed, state.profile, state.dismissed],
  );
  const rankIndex = useMemo(() => new Map(ranked.map((r, i) => [r.person.id, i + 1])), [ranked]);

  const rows = ranked.filter((r) => {
    const q = filters.q.trim().toLowerCase();
    if (q && !`${r.person.name} ${r.company.name} ${r.company.sectorTags.join(" ")}`.toLowerCase().includes(q)) return false;
    if (filters.sector && !r.company.sectorTags.includes(filters.sector)) return false;
    if (filters.stage && r.company.stage !== filters.stage) return false;
    if (filters.city && !r.company.city.split(" / ").includes(filters.city)) return false;
    if (filters.hiring && !r.company.hiring) return false;
    if (filters.connectedOnly && !r.common.signals.some((s) => s.kind !== "city")) return false;
    if (filters.email && r.contact?.status !== filters.email) return false;
    return true;
  });
  const open = ranked.find((r) => r.person.id === openId) ?? null;
  const active = activeCount(filters);

  if (!ready) return <TableSkeleton />;
  if (!state.confirmed)
    return (
      <div className="mx-auto max-w-[1280px]">
        <PageHeader title="Founders" />
        <div className="mx-4 rounded-2xl bg-sheet px-6 py-16 text-center shadow-panel md:mx-10">
          <p className="display mx-auto max-w-[24ch] text-[26px]">Add your background to see founders ranked for you.</p>
          <Link href="/app/background" className={buttonCls("primary", "md", "mt-7")}>Add your background</Link>
        </div>
      </div>
    );

  const connected = ranked.filter((r) => r.common.signals.some((s) => s.kind !== "city")).length;
  const next = rows.filter((r) => !state.drafts[r.person.id]).slice(0, 10).map((r) => r.person.id);
  const rankOf = (r: Ranked) => rankIndex.get(r.person.id) ?? 0;

  return (
    <div className="mx-auto max-w-[1280px] pb-16">
      <PageHeader
        title={<><CountUp to={ranked.length} duration={1.1} /> founders, ranked for you</>}
        sub={
          <>
            {connected} share some ground with you.
            {state.dismissed.length > 0 && (
              <>
                {" "}
                <button type="button" className="font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink" onClick={() => update((s) => ({ ...s, dismissed: [] }))}>Show {state.dismissed.length} hidden</button>
              </>
            )}
          </>
        }
      >
        {next.length > 0 && (
          <Magnet padding={40} magnetStrength={5}>
            <Button variant="primary" onClick={() => start(next)} disabled={queue.running} title="Writes a first draft for each, then you review them one by one.">
              <ListChecks size={15} /> Draft the top {next.length}
            </Button>
          </Magnet>
        )}
      </PageHeader>

      <div className="px-4 md:px-10">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block lg:w-72">
            <Search size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faded" />
            <input
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="Search founders or companies"
              aria-label="Search founders or companies"
              className="h-9 w-full rounded-full bg-sheet pr-3 pl-9 text-[13.5px] shadow-[inset_0_0_0_1px_var(--rule)] outline-none placeholder:text-faded/70 focus:shadow-[inset_0_0_0_2px_var(--rose)]"
            />
          </label>
          <div className="lg:hidden">
            <Button size="sm" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>
              <SlidersHorizontal size={14} /> Filters{active ? ` (${active})` : ""}
            </Button>
          </div>
          <div className={showFilters ? "block" : "hidden lg:block"}>
            <FilterBar filters={filters} setFilters={setFilters} />
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-xl bg-sheet px-6 py-14 text-center shadow-panel">
            <p className="text-[15px]">{ranked.length ? "No founders match this search and these filters." : "All founders are hidden."}</p>
            {(active > 0 || filters.q) && <Button className="mt-4" onClick={() => setFilters(NO_FILTERS)}>Clear search and filters</Button>}
            {!ranked.length && state.dismissed.length > 0 && <Button className="mt-4" onClick={() => update(s => ({ ...s, dismissed: [] }))}>Show hidden founders</Button>}
          </div>
        ) : (
          <>
            <FounderTable rows={rows} rankOf={rankOf} stageOf={(id) => state.pipeline[id]?.stage} onOpen={setOpenId} />
            <FounderList rows={rows} rankOf={rankOf} stageOf={(id) => state.pipeline[id]?.stage} onOpen={setOpenId} />
          </>
        )}
      </div>

      <FounderDrawer row={open} onClose={() => setOpenId(null)} />
    </div>
  );
}
