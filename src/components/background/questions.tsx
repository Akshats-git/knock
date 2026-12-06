"use client";

import { MapPin } from "lucide-react";
import { ChipField, TogglePill } from "@/components/ui";
import { DOMAIN_TAGS, tagLabel } from "@/lib/taxonomy";
import type { Company, UserProfile } from "@/lib/types";
import { Section } from "./from-cv";

const STAGES: Company["stage"][] = ["pre-seed", "seed", "series-a", "series-b", "later"];
const STAGE_LABEL: Record<Company["stage"], string> = { "pre-seed": "Pre-seed", seed: "Seed", "series-a": "Series A", "series-b": "Series B", later: "Later" };

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-3.5">
      <div className="mb-2 text-[12.5px] text-faded">{label}</div>
      {children}
    </div>
  );
}

/** What a CV rarely says: home, communities, what you want to work on, and where. */
export function Questions({ p, set }: { p: UserProfile; set: (patch: Partial<UserProfile>) => void }) {
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const prefs = p.preferences;
  return (
    <Section title="Not on your CV">
      <Group label="Home town">
        <label className="flex items-center gap-2 rounded-xl bg-paper px-3.5 py-2.5 focus-within:shadow-[0_0_0_2px_var(--rose)]">
          <MapPin size={15} className="text-faded" />
          <input data-ring="parent" aria-label="Home town" className="w-full bg-transparent text-[14px] outline-none placeholder:text-faded/60" value={p.hometown} onChange={(e) => set({ hometown: e.target.value })} placeholder="City or state" />
        </label>
      </Group>
      <ChipField label="Clubs and communities" values={p.communities} onChange={(v) => set({ communities: v })} placeholder="Hackathons, open source" />
      <Group label="What you want to work on">
        <div className="flex flex-wrap gap-1.5">
          {DOMAIN_TAGS.map((t) => (
            <TogglePill key={t} on={p.interests.includes(t)} onClick={() => set({ interests: toggle(p.interests, t) })}>{tagLabel(t)}</TogglePill>
          ))}
        </div>
      </Group>
      <Group label="Company stage">
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((s) => (
            <TogglePill key={s} on={prefs.stages.includes(s)} onClick={() => set({ preferences: { ...prefs, stages: toggle(prefs.stages, s) } })}>{STAGE_LABEL[s]}</TogglePill>
          ))}
        </div>
      </Group>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <ChipField label="Cities you would move to" values={prefs.cities} onChange={(v) => set({ preferences: { ...prefs, cities: v } })} placeholder="Bengaluru" />
        </div>
        <TogglePill on={prefs.remoteOk} onClick={() => set({ preferences: { ...prefs, remoteOk: !prefs.remoteOk } })}>Remote is fine</TogglePill>
      </div>
    </Section>
  );
}
