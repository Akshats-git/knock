"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { FileUp, Loader2, Plus, Trash2 } from "lucide-react";
import { clsx } from "clsx";
import { toast } from "sonner";
import { PageHeader } from "@/components/shell";
import { Button, ChipField, Field, inputCls } from "@/components/ui";
import { saveCv, useStore } from "@/lib/store";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import { DOMAIN_TAGS, tagLabel } from "@/lib/taxonomy";
import type { Company, UserProfile } from "@/lib/types";

const STAGES: Company["stage"][] = ["pre-seed", "seed", "series-a", "series-b", "later"];

export default function BackgroundPage() {
  return (
    <Suspense>
      <Background />
    </Suspense>
  );
}

function Background() {
  const { state, update, ready } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [parsing, setParsing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const p = state.profile;

  const set = useCallback(
    (patch: Partial<UserProfile>) => update((s) => ({ ...s, profile: { ...s.profile, ...patch }, confirmed: false })),
    [update],
  );

  const loadSample = useCallback(
    (key: keyof typeof SAMPLE_PROFILES) => {
      update((s) => ({ ...s, profile: { ...SAMPLE_PROFILES[key], email: s.profile.email }, profileSource: "sample", confirmed: false, cvName: null }));
    },
    [update],
  );

  useEffect(() => {
    const sample = params.get("sample");
    if (ready && sample && sample in SAMPLE_PROFILES && state.profileSource === "none") loadSample(sample as keyof typeof SAMPLE_PROFILES);
  }, [ready, params, state.profileSource, loadSample]);

  async function onFile(file: File) {
    if (file.type !== "application/pdf") return toast.error("Upload your CV as a PDF.");
    setParsing(true);
    try {
      const fd = new FormData();
      fd.append("cv", file);
      const res = await fetch("/api/parse-cv", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      await saveCv(file).catch(() => {});
      update((s) => ({
        ...s,
        profile: { ...s.profile, ...json.profile, preferences: s.profile.preferences, email: s.profile.email },
        profileSource: "cv",
        confirmed: false,
        cvName: file.name,
      }));
      toast.success(json.via === "rules" ? "CV read with the built-in rules. Check each group below." : "CV read. Check each group below before you go on.");
    } catch (e) {
      toast.error((e as Error).message || "Could not read that CV.");
    } finally {
      setParsing(false);
    }
  }

  const canConfirm = p.name.trim() && (p.colleges.length || p.pastCompanies.length) && p.interests.length;

  return (
    <div>
      <PageHeader title="Your background" sub="Knock ranks founders by what you share with them. Nothing is used until you confirm it." />

      <div className="grid gap-8 px-4 py-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
        {/* Left: sources and questions */}
        <section className="space-y-8">
          <div>
            <h2 className="text-[15px] font-semibold">Start from</h2>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files[0];
                if (f) onFile(f);
              }}
              className={clsx(
                "mt-3 flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-7 text-center transition-colors duration-150",
                dragOver ? "border-ink bg-sheet" : "border-rule bg-sheet/60",
              )}
            >
              {parsing ? (
                <p className="flex items-center gap-2 text-faded">
                  <Loader2 size={16} className="animate-spin motion-reduce:animate-none" /> Reading your CV
                </p>
              ) : (
                <>
                  <FileUp size={20} className="text-faded" strokeWidth={1.6} />
                  <p className="mt-2">
                    Drop your CV here, or{" "}
                    <button type="button" className="font-medium underline underline-offset-2" onClick={() => fileRef.current?.click()}>
                      choose a PDF
                    </button>
                  </p>
                  <p className="mt-1 text-[12.5px] text-faded">{state.cvName ? `Using ${state.cvName}` : "Text PDFs up to 5 MB. Kept in this browser only."}</p>
                </>
              )}
              <input ref={fileRef} type="file" accept="application/pdf" className="sr-only" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-faded">
              Or try a sample student:
              <Button size="sm" onClick={() => loadSample("riya")}>Riya, IIT Madras</Button>
              <Button size="sm" onClick={() => loadSample("arjun")}>Arjun, BITS Pilani</Button>
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="text-[15px] font-semibold">Four questions your CV may not answer</h2>
            <Field label="Where is home?" hint="City or state">
              <input className={inputCls} value={p.hometown} onChange={(e) => set({ hometown: e.target.value })} placeholder="Kochi" />
            </Field>
            <div className="rounded-md bg-sheet px-3 shadow-[0_0_0_1px_var(--rule)]">
              <ChipField label="Clubs, competitions, communities" values={p.communities} onChange={(v) => set({ communities: v })} placeholder="Hackathons, Olympiads, open-source projects" />
            </div>
            <div>
              <div className="text-[13px] font-medium">What do you want to work on?</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DOMAIN_TAGS.map((t) => {
                  const on = p.interests.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set({ interests: on ? p.interests.filter((x) => x !== t) : [...p.interests, t] })}
                      className={clsx(
                        "rounded-full px-2.5 py-1 text-[12.5px] transition-colors duration-150",
                        on ? "bg-ink text-sheet" : "bg-sheet text-faded shadow-[0_0_0_1px_var(--rule)] hover:text-ink",
                      )}
                    >
                      {tagLabel(t)}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="text-[13px] font-medium">Company stage</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {STAGES.map((s) => {
                    const on = p.preferences.stages.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set({ preferences: { ...p.preferences, stages: on ? p.preferences.stages.filter((x) => x !== s) : [...p.preferences.stages, s] } })}
                        className={clsx("rounded-full px-2.5 py-1 text-[12.5px]", on ? "bg-ink text-sheet" : "bg-sheet text-faded shadow-[0_0_0_1px_var(--rule)] hover:text-ink")}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="rounded-md bg-sheet px-3 shadow-[0_0_0_1px_var(--rule)]">
                  <ChipField label="Cities you would move to" values={p.preferences.cities} onChange={(v) => set({ preferences: { ...p.preferences, cities: v } })} placeholder="Bengaluru" />
                </div>
                <label className="mt-2 flex items-center gap-2 text-[13px]">
                  <input type="checkbox" checked={p.preferences.remoteOk} onChange={(e) => set({ preferences: { ...p.preferences, remoteOk: e.target.checked } })} className="accent-[var(--ink)]" />
                  Remote is fine
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Right: what we read */}
        <section aria-labelledby="read-title" className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-lg bg-sheet shadow-[0_0_0_1px_var(--rule)]">
            <div className="flex items-center justify-between border-b border-rule px-4 py-3">
              <h2 id="read-title" className="text-[15px] font-semibold">What we read</h2>
              <span className="text-[12.5px] text-faded">
                {state.profileSource === "cv" ? "From your CV" : state.profileSource === "sample" ? "Sample student" : "Nothing yet"}
              </span>
            </div>
            {state.profileSource === "none" && !p.name ? (
              <p className="px-4 py-10 text-center text-faded">Upload your CV or try a sample student. The facts we find show up here for you to check.</p>
            ) : (
              <div className="divide-y divide-rule-soft px-4">
                <div className="grid gap-3 py-3 sm:grid-cols-2">
                  <Field label="Name">
                    <input className={inputCls} value={p.name} onChange={(e) => set({ name: e.target.value })} />
                  </Field>
                  <Field label="Current city">
                    <input className={inputCls} value={p.currentCity} onChange={(e) => set({ currentCity: e.target.value })} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="One line about you">
                      <input className={inputCls} value={p.headline} onChange={(e) => set({ headline: e.target.value })} />
                    </Field>
                  </div>
                </div>
                <ChipField label="Education" values={p.colleges} onChange={(v) => set({ colleges: v })} placeholder="Add a college" />
                <ChipField label="Experience, including internships" values={p.pastCompanies} onChange={(v) => set({ pastCompanies: v })} placeholder="Add a company" />
                <ChipField label="Skills" values={p.skills} onChange={(v) => set({ skills: v })} />
                <ChipField label="Interests" values={p.interests} onChange={(v) => set({ interests: v })} format={tagLabel} />
                <ChipField label="Communities" values={p.communities} onChange={(v) => set({ communities: v })} />
                <div className="py-3">
                  <div className="mb-1.5 text-[13px] text-faded">Things you have built</div>
                  <div className="space-y-2">
                    {p.projects.map((pr, i) => (
                      <div key={i} className="grid grid-cols-[7rem_minmax(0,1fr)_auto] gap-2">
                        <input className={inputCls} value={pr.name} aria-label="Project name"
                          onChange={(e) => set({ projects: p.projects.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })} />
                        <input className={inputCls} value={pr.summary} aria-label="What it does"
                          onChange={(e) => set({ projects: p.projects.map((x, j) => (j === i ? { ...x, summary: e.target.value } : x)) })} />
                        <Button variant="ghost" size="sm" aria-label="Remove project" onClick={() => set({ projects: p.projects.filter((_, j) => j !== i) })}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    ))}
                    <Button variant="ghost" size="sm" onClick={() => set({ projects: [...p.projects, { name: "", summary: "" }] })}>
                      <Plus size={14} /> Add a project
                    </Button>
                  </div>
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2 border-t border-rule px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[12.5px] text-faded">
                {canConfirm ? "Looks complete. Confirm to rank founders." : "Add your name, a college or company, and at least one interest."}
              </p>
              <Button
                variant="primary"
                disabled={!canConfirm}
                onClick={() => {
                  update((s) => ({ ...s, confirmed: true }));
                  router.push("/app/founders");
                }}
              >
                Confirm and rank founders
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
