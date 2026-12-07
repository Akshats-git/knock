"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { Plus, X } from "lucide-react";
import { TogglePill } from "@/components/ui";
import { DOMAIN_TAGS, tagLabel } from "@/lib/taxonomy";
import type { Company, UserProfile } from "@/lib/types";

type Set = (patch: Partial<UserProfile>) => void;

const STAGES: Company["stage"][] = ["pre-seed", "seed", "series-a", "series-b", "later"];
const STAGE_LABEL: Record<Company["stage"], string> = { "pre-seed": "Pre-seed", seed: "Seed", "series-a": "Series A", "series-b": "Series B", later: "Later" };

const box = "rounded-xl bg-sheet shadow-[0_0_0_1.5px_var(--ink)] transition-shadow duration-150 focus-within:shadow-[0_0_0_2px_var(--ink),3px_3px_0_var(--pill)]";
const input = "w-full bg-transparent px-3.5 py-2.5 text-[14px] outline-none placeholder:text-faded/70";

/** Everything Knock uses, in three numbered rows. A CV fills most of it; the rest is typed in place. */
export function Details({ p, set }: { p: UserProfile; set: Set }) {
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const prefs = p.preferences;
  const project = (i: number, patch: Partial<UserProfile["projects"][number]>) => set({ projects: p.projects.map((x, j) => (j === i ? { ...x, ...patch } : x)) });

  return (
    <div>
      <Row n="01" title="About you" note="Who the emails come from.">
        <Label text="Your name">
          <div className={box}>
            <input data-ring="parent" className={clsx(input, "display py-3 text-[24px] sm:text-[28px]")} value={p.name} aria-label="Your name" placeholder="Your name" onChange={(e) => set({ name: e.target.value })} />
          </div>
        </Label>
        <Label text="One line about you">
          <div className={box}>
            <input data-ring="parent" className={input} value={p.headline} aria-label="One line about you" placeholder="Final-year CS student who builds voice tools" onChange={(e) => set({ headline: e.target.value })} />
          </div>
        </Label>
        <div className="grid gap-5 sm:grid-cols-2">
          <Label text="Current city">
            <div className={box}><input data-ring="parent" className={input} value={p.currentCity} aria-label="Current city" placeholder="Chennai" onChange={(e) => set({ currentCity: e.target.value })} /></div>
          </Label>
          <Label text="Home town">
            <div className={box}><input data-ring="parent" className={input} value={p.hometown} aria-label="Home town" placeholder="City or state" onChange={(e) => set({ hometown: e.target.value })} /></div>
          </Label>
        </div>
        <Label text="Clubs and communities">
          <Chips values={p.communities} onChange={(v) => set({ communities: v })} placeholder="Hackathons, open source" />
        </Label>
      </Row>

      <Row n="02" title="Education and work" note="Usually filled from your CV.">
        <Label text="Colleges"><Chips values={p.colleges} onChange={(v) => set({ colleges: v })} placeholder="IIT Madras" /></Label>
        <Label text="Companies"><Chips values={p.pastCompanies} onChange={(v) => set({ pastCompanies: v })} placeholder="Where you have interned or worked" /></Label>
        <Label text="Skills"><Chips values={p.skills} onChange={(v) => set({ skills: v })} placeholder="Python, React" /></Label>
        <Label text="Projects">
          <ul className="space-y-2.5">
            {p.projects.map((pr, i) => (
              <li key={i} className={clsx(box, "group relative px-3.5 py-2.5")}>
                <input data-ring="parent" aria-label="Project name" className="w-full bg-transparent pr-7 text-[14px] font-semibold outline-none placeholder:text-faded/70" value={pr.name} placeholder="Project name" onChange={(e) => project(i, { name: e.target.value })} />
                <textarea data-ring="parent" aria-label="Project details" rows={2} className="mt-0.5 block field-sizing-content w-full min-h-10 resize-y bg-transparent text-[13px] text-faded outline-none placeholder:text-faded/70" value={pr.summary} placeholder="What you built and how" onChange={(e) => project(i, { summary: e.target.value })} />
                <button type="button" aria-label="Remove project" onClick={() => set({ projects: p.projects.filter((_, j) => j !== i) })} className="absolute top-2 right-2 rounded-full p-1 text-faded transition-colors duration-150 hover:bg-rule-soft hover:text-ink">
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => set({ projects: [...p.projects, { name: "", summary: "" }] })} className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold shadow-[0_0_0_1.5px_var(--ink)] transition-colors duration-150 hover:bg-pill">
            <Plus size={14} /> Add a project
          </button>
        </Label>
      </Row>

      <Row n="03" title="What you want" note="Founders whose companies fit this rank higher.">
        <Label text="What you want to work on">
          <div className="flex flex-wrap gap-1.5">
            {DOMAIN_TAGS.map((t) => (
              <TogglePill key={t} on={p.interests.includes(t)} onClick={() => set({ interests: toggle(p.interests, t) })}>{tagLabel(t)}</TogglePill>
            ))}
          </div>
        </Label>
        <Label text="Company stage">
          <div className="flex flex-wrap gap-1.5">
            {STAGES.map((s) => (
              <TogglePill key={s} on={prefs.stages.includes(s)} onClick={() => set({ preferences: { ...prefs, stages: toggle(prefs.stages, s) } })}>{STAGE_LABEL[s]}</TogglePill>
            ))}
          </div>
        </Label>
        <Label text="Cities you would move to">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1"><Chips values={prefs.cities} onChange={(v) => set({ preferences: { ...prefs, cities: v } })} placeholder="Bengaluru" /></div>
            <TogglePill on={prefs.remoteOk} onClick={() => set({ preferences: { ...prefs, remoteOk: !prefs.remoteOk } })}>Remote is fine</TogglePill>
          </div>
        </Label>
      </Row>
    </div>
  );
}

function Row({ n, title, note, children }: { n: string; title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t-2 border-ink py-9 md:grid-cols-[240px_minmax(0,1fr)] md:gap-12">
      <div>
        <span className="tabular text-[12px] font-semibold text-faded">{n}</span>
        <h2 className="display mt-2 text-[24px]">{title}</h2>
        <p className="mt-2 text-[13.5px] leading-[1.55] text-faded">{note}</p>
      </div>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-[11px] font-semibold tracking-[0.1em] text-ink/70 uppercase">{text}</div>
      {children}
    </div>
  );
}

/** Chips with a free-text adder inside one outlined box. Enter or comma adds; backspace on empty removes the last. */
function Chips({ values, onChange, placeholder }: { values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft("");
  };
  return (
    <div className={clsx(box, "flex min-h-11 flex-wrap items-center gap-1.5 px-2 py-1.5")}>
      {values.map((v) => (
        <span key={v} className="inline-flex items-center gap-1 rounded-full bg-pill py-1 pr-1 pl-3 text-[13px] font-medium text-[#1f1418]">
          {v}
          <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="rounded-full p-0.5 transition-colors hover:bg-white/70">
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        data-ring="parent"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && values.length) onChange(values.slice(0, -1));
        }}
        onBlur={add}
        placeholder={values.length ? "Add more" : placeholder}
        aria-label={`Add ${placeholder}`}
        className="min-w-32 flex-1 bg-transparent px-1.5 py-1 text-[14px] outline-none placeholder:text-faded/70"
      />
    </div>
  );
}
