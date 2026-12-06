"use client";

import { Button, Select, TogglePill } from "@/components/ui";
import { EMAIL_BADGE, companies } from "@/lib/data";
import { tagLabel } from "@/lib/taxonomy";
import type { EmailStatus } from "@/lib/types";

export interface Filters { q: string; sector: string; stage: string; city: string; hiring: boolean; connectedOnly: boolean; email: "" | EmailStatus }
export const NO_FILTERS: Filters = { q: "", sector: "", stage: "", city: "", hiring: false, connectedOnly: false, email: "" };
export const activeCount = (f: Filters) => Object.entries(f).filter(([k, v]) => k !== "q" && v).length;

const SECTORS = [...new Set(companies.flatMap((c) => c.sectorTags))].sort();
const STAGES = ["pre-seed", "seed", "series-a", "series-b", "later"] as const;
const CITIES = [...new Set(companies.flatMap((c) => c.city.split(" / ")))].sort();

export function filtersFromQuery(params: Pick<URLSearchParams, "get">): Filters {
  const option = (key: string, values: readonly string[]) => {
    const value = params.get(key) ?? "";
    return values.includes(value) ? value : "";
  };
  return {
    q: params.get("q") ?? "", city: option("city", CITIES), stage: option("stage", STAGES),
    sector: option("sector", SECTORS), email: option("email", Object.keys(EMAIL_BADGE)) as Filters["email"],
    hiring: params.get("hiring") === "1", connectedOnly: params.get("connectedOnly") === "1",
  };
}

export function FilterBar({ filters, setFilters }: { filters: Filters; setFilters: (f: Filters) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <TogglePill on={filters.connectedOnly} onClick={() => setFilters({ ...filters, connectedOnly: !filters.connectedOnly })}>Shared ground</TogglePill>
      <TogglePill on={filters.hiring} onClick={() => setFilters({ ...filters, hiring: !filters.hiring })}>Hiring</TogglePill>
      <Select label="Sector" value={filters.sector} onChange={(v) => setFilters({ ...filters, sector: v })} options={SECTORS.map((s) => [s, tagLabel(s)])} />
      <Select label="Stage" value={filters.stage} onChange={(v) => setFilters({ ...filters, stage: v })} options={STAGES.map((s) => [s, s])} />
      <Select label="City" value={filters.city} onChange={(v) => setFilters({ ...filters, city: v })} options={CITIES.map((s) => [s, s])} />
      <Select label="Email" value={filters.email} onChange={(v) => setFilters({ ...filters, email: v as EmailStatus | "" })} options={Object.entries(EMAIL_BADGE).map(([k, b]) => [k, b.label])} />
      {activeCount(filters) > 0 && <Button variant="ghost" size="sm" onClick={() => setFilters({ ...NO_FILTERS, q: filters.q })}>Clear filters</Button>}
    </div>
  );
}
