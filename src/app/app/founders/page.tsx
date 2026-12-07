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
import { BestMatches, FounderList, TableSkeleton } from "@/components/founders/founder-table";
import { companies, contacts, facts, people } from "@/lib/data";
import { groupFounders, hasSharedGround, rankForDiscovery, rankFounders, type Ranked } from "@/lib/score";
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
    () => (state.confirmed ? rankForDiscovery(rankFounders(state.profile, people, companies, facts, contacts, new Set(state.dismissed))) : []),
    [state.confirmed, state.profile, state.dismissed],
  );
  const rankIndex = useMemo(() => new Map(groupFounders(ranked).map(([r], i) => [r.company.id, i + 1])), [ranked]);

  const rows = ranked.filter((r) => {
    const q = filters.q.trim().toLowerCase();
    if (q && !`${r.person.name} ${r.company.name} ${r.company.sectorTags.join(" ")}`.toLowerCase().includes(q)) return false;
    if (filters.sector && !r.company.sectorTags.includes(filters.sector)) return false;
    if (filters.stage && r.company.stage !== filters.stage) return false;
    if (filters.city && !r.company.city.split(" / ").includes(filters.city)) return false;
    if (filters.hiring && !r.hiring) return false;
    if (filters.connectedOnly && !hasSharedGround(r)) return false;
    if (filters.email && (r.contact?.status ?? "unchecked") !== filters.email) return false;
    return true;
  });
  const open = ranked.find((r) => r.person.id === openId) ?? null;
  const active = activeCount(filters);

  if (!ready) return <TableSkeleton />;
  if (!state.confirmed)
    return (
      <div className="mx-auto max-w-[640px] px-4 pt-14 text-center">
        <p className="display mx-auto max-w-[20ch] text-[30px]">Find founders at companies where your work fits.</p>
        <Link href="/app/background" className={buttonCls("primary", "lg", "mt-7")}>Add your background</Link>
      </div>
    );

  const connected = ranked.filter(hasSharedGround).length;
  const groups = groupFounders(rows);
  const draftedCompanies = new Set(ranked.filter(r => state.drafts[r.person.id]).map(r => r.company.id));
  const next = groups.filter(([r]) => !draftedCompanies.has(r.company.id)).slice(0, 10).map(([r]) => r.person.id);
  const rankOf = (r: Ranked) => rankIndex.get(r.company.id) ?? 0;
  const stageOf = (id: string) => state.pipeline[id]?.stage;
  const first = groups[0]?.[0];
  const best = active || filters.q || !first || (!hasSharedGround(first) && !first.projectMatch) ? [] : groups.slice(0, 3);
  const rest = groups.slice(best.length);

  return (
    <div className="mx-auto max-w-[1280px] pb-16">
      <PageHeader
        title="Founders"
        sub={
          <>
            <CountUp to={ranked.length} duration={0.9} /> founders ranked for you, {connected} with shared ground, across {rankIndex.size} companies.
            {ranked.length > 0 && !connected && " Ordered by company fit."}
            {ranked.length > 0 && state.dismissed.length > 0 && (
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
          <div className="flex items-center gap-2 lg:w-72 lg:shrink-0">
            <label className="relative block min-w-0 flex-1">
              <Search size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faded" />
              <input
                value={filters.q}
                onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                placeholder="Search founders or companies"
                aria-label="Search founders or companies"
                className="h-9 w-full rounded-full bg-sheet pr-3 pl-9 text-[13.5px] shadow-[inset_0_0_0_1.5px_var(--ink)] outline-none placeholder:text-faded/70 focus:shadow-[inset_0_0_0_2px_var(--ink)]"
              />
            </label>
            {(active > 0 || filters.q) && (
              <Button variant="ghost" size="sm" aria-label="Clear search and filters" onClick={() => setFilters(NO_FILTERS)}>Clear</Button>
            )}
          </div>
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
            {!ranked.length && state.dismissed.length > 0 && <Button className="mt-4" onClick={() => update(s => ({ ...s, dismissed: [] }))}>Show hidden founders</Button>}
          </div>
        ) : (
          <div className="space-y-8">
            {best.length > 0 && (
              <section aria-label="Best matches">
                <h2 className="mb-3 text-[13px] font-semibold tracking-wide text-rose-deep">Best matches</h2>
                <BestMatches groups={best} rankOf={rankOf} stageOf={stageOf} onOpen={setOpenId} />
              </section>
            )}
            {rest.length > 0 && (
              <section aria-label="Ranked companies">
                {best.length > 0 && <h2 className="mb-3 text-[13px] font-semibold tracking-wide text-faded">Everyone else</h2>}
                <FounderList groups={rest} rankOf={rankOf} stageOf={stageOf} onOpen={setOpenId} />
              </section>
            )}
          </div>
        )}
      </div>

      <FounderDrawer row={open} onClose={() => setOpenId(null)} />
    </div>
  );
}
