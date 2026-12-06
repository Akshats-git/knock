"use client";

import { Plus, X } from "lucide-react";
import { ChipField } from "@/components/ui";
import type { UserProfile } from "@/lib/types";

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[20px] bg-sheet px-5 pt-4 pb-2 shadow-panel sm:px-6">
      <h2 className="pb-1 text-[13px] font-semibold tracking-wide text-rose-deep">{title}</h2>
      <div className="divide-y divide-rule-soft">{children}</div>
    </section>
  );
}

/** The facts read from the CV, each group editable. */
export function FromCv({ p, set }: { p: UserProfile; set: (patch: Partial<UserProfile>) => void }) {
  const project = (i: number, patch: Partial<UserProfile["projects"][number]>) => set({ projects: p.projects.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
  return (
    <Section title="From your CV">
      <ChipField label="Education" values={p.colleges} onChange={(v) => set({ colleges: v })} placeholder="Add a college" />
      <ChipField label="Experience" values={p.pastCompanies} onChange={(v) => set({ pastCompanies: v })} placeholder="Add a company" />
      <ChipField label="Skills" values={p.skills} onChange={(v) => set({ skills: v })} placeholder="Add a skill" />
      <div className="py-3.5">
        <div className="mb-2 text-[12.5px] text-faded">Projects</div>
        <ul className="space-y-2">
          {p.projects.map((pr, i) => (
            <li key={i} className="group relative rounded-xl bg-paper px-3.5 py-2.5 focus-within:shadow-[0_0_0_2px_var(--rose)]">
              <input data-ring="parent" aria-label="Project name" className="w-full bg-transparent pr-7 text-[14px] font-medium outline-none placeholder:text-faded/60" value={pr.name} placeholder="Project name" onChange={(e) => project(i, { name: e.target.value })} />
              <input data-ring="parent" aria-label="What it does" className="mt-0.5 w-full bg-transparent text-[13px] text-faded outline-none placeholder:text-faded/60" value={pr.summary} placeholder="What it does" onChange={(e) => project(i, { summary: e.target.value })} />
              <button type="button" aria-label="Remove project" onClick={() => set({ projects: p.projects.filter((_, j) => j !== i) })} className="absolute top-2 right-2 rounded-full p-1 text-faded opacity-60 transition-opacity duration-150 group-hover:opacity-100 hover:bg-rose-soft hover:text-rose-deep">
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => set({ projects: [...p.projects, { name: "", summary: "" }] })} className="mt-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[13px] font-medium text-rose-deep hover:bg-rose-soft">
          <Plus size={14} /> Add a project
        </button>
      </div>
    </Section>
  );
}
