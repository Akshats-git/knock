"use client";

import { ChipField, Field, TogglePill, inputCls } from "@/components/ui";
import { DOMAIN_TAGS, tagLabel } from "@/lib/taxonomy";
import type { Company, UserProfile } from "@/lib/types";

const STAGES: Company["stage"][] = ["pre-seed", "seed", "series-a", "series-b", "later"];
const STAGE_LABEL: Record<Company["stage"], string> = { "pre-seed": "Pre-seed", seed: "Seed", "series-a": "Series A", "series-b": "Series B", later: "Later" };

/** What a CV rarely says: home, communities, what you want to work on, and where. */
export function Questions({ p, set }: { p: UserProfile; set: (patch: Partial<UserProfile>) => void }) {
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  return (
    <div className="space-y-7">
      <Field label="Where is home?" hint="City or state">
        <input className={inputCls} value={p.hometown} onChange={(e) => set({ hometown: e.target.value })} placeholder="Kochi" />
      </Field>
      <div className="rounded-lg bg-sheet px-3.5 shadow-[0_0_0_1px_var(--rule)]">
        <ChipField label="Clubs, competitions and communities" values={p.communities} onChange={(v) => set({ communities: v })} placeholder="Hackathons, Olympiads, open source" />
      </div>
      <div>
        <div className="text-[13px] font-medium">What do you want to work on?</div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {DOMAIN_TAGS.map((t) => (
            <TogglePill key={t} on={p.interests.includes(t)} onClick={() => set({ interests: toggle(p.interests, t) })}>{tagLabel(t)}</TogglePill>
          ))}
        </div>
      </div>
      <div>
        <div className="text-[13px] font-medium">Company stage</div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {STAGES.map((s) => (
            <TogglePill key={s} on={p.preferences.stages.includes(s)} onClick={() => set({ preferences: { ...p.preferences, stages: toggle(p.preferences.stages, s) } })}>{STAGE_LABEL[s]}</TogglePill>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="rounded-lg bg-sheet px-3.5 shadow-[0_0_0_1px_var(--rule)]">
          <ChipField label="Cities you would move to" values={p.preferences.cities} onChange={(v) => set({ preferences: { ...p.preferences, cities: v } })} placeholder="Bengaluru" />
        </div>
        <TogglePill on={p.preferences.remoteOk} onClick={() => set({ preferences: { ...p.preferences, remoteOk: !p.preferences.remoteOk } })}>Remote is fine</TogglePill>
      </div>
    </div>
  );
}
