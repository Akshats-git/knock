"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button, ChipField, Field, Panel, inputCls } from "@/components/ui";
import { tagLabel } from "@/lib/taxonomy";
import type { UserProfile } from "@/lib/types";

/** Every fact Knock will use, editable, with the confirm action at the foot. */
export function WhatWeRead({ p, set, source, canConfirm, onConfirm }: { p: UserProfile; set: (patch: Partial<UserProfile>) => void; source: "none" | "sample" | "cv" | "manual"; canConfirm: boolean; onConfirm: () => void }) {
  const empty = source === "none" && !p.colleges.length && !p.pastCompanies.length && !p.skills.length;
  return (
    <Panel title="What we read" aside={source === "cv" ? "From your CV" : source === "sample" ? "Sample student" : source === "manual" ? "Entered by you" : "Not started"} className="overflow-hidden">
      {empty && (
        <p className="border-b border-rule-soft bg-inland/60 px-5 py-4 text-[13.5px] text-faded">
          Upload your CV or pick a sample student, and the facts we find appear here for you to check. You can also type them in.
        </p>
      )}
      <div className="divide-y divide-rule-soft px-5">
        <div className="grid gap-4 py-4 sm:grid-cols-2">
          <Field label="Name">
            <input className={inputCls} value={p.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Current city">
            <input className={inputCls} value={p.currentCity} onChange={(e) => set({ currentCity: e.target.value })} placeholder="Chennai" />
          </Field>
          <div className="sm:col-span-2">
            <Field label="One line about you">
              <input className={inputCls} value={p.headline} onChange={(e) => set({ headline: e.target.value })} placeholder="Final-year CS student who builds developer tools" />
            </Field>
          </div>
        </div>
        <ChipField label="Education" values={p.colleges} onChange={(v) => set({ colleges: v })} placeholder="Add a college" />
        <ChipField label="Experience, including internships" values={p.pastCompanies} onChange={(v) => set({ pastCompanies: v })} placeholder="Add a company" />
        <ChipField label="Skills" values={p.skills} onChange={(v) => set({ skills: v })} placeholder="Add a skill" />
        <ChipField label="Interests" values={p.interests} onChange={(v) => set({ interests: v })} format={tagLabel} />
        <div className="py-3.5">
          <div className="mb-2 text-[12.5px] text-faded">Things you have built</div>
          <div className="space-y-2">
            {p.projects.map((pr, i) => (
              <div key={i} className="grid grid-cols-[7.5rem_minmax(0,1fr)_auto] gap-2">
                <input className={inputCls} value={pr.name} aria-label="Project name" placeholder="Name" onChange={(e) => set({ projects: p.projects.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                <input className={inputCls} value={pr.summary} aria-label="What it does" placeholder="What it does" onChange={(e) => set({ projects: p.projects.map((x, j) => (j === i ? { ...x, summary: e.target.value } : x)) })} />
                <Button variant="ghost" size="sm" className="h-10 w-10 px-0" aria-label="Remove project" onClick={() => set({ projects: p.projects.filter((_, j) => j !== i) })}>
                  <Trash2 size={15} />
                </Button>
              </div>
            ))}
            <Button variant="ghost" size="sm" className="-ml-2" onClick={() => set({ projects: [...p.projects, { name: "", summary: "" }] })}>
              <Plus size={14} /> Add a project
            </Button>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 border-t border-rule-soft bg-paper/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-faded">{canConfirm ? "Looks complete. Confirm it to rank founders." : "Add your name, a college or company, and at least one interest."}</p>
        <Button variant="primary" disabled={!canConfirm} onClick={onConfirm}>Confirm and rank founders</Button>
      </div>
    </Panel>
  );
}
