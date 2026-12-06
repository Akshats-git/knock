"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app-shell/page-header";
import { CvDrop } from "@/components/background/cv-drop";
import { Questions } from "@/components/background/questions";
import { WhatWeRead } from "@/components/background/what-we-read";
import { Button } from "@/components/ui";
import { storeCv, useStore } from "@/lib/store";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import type { UserProfile } from "@/lib/types";

export default function BackgroundPage() {
  return (
    <Suspense>
      <Background />
    </Suspense>
  );
}

function Background() {
  const { userId, state, update, ready, loadSample } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [parsingRevision, setParsingRevision] = useState<string | null>(null);
  const parsing = parsingRevision === state.profileRevision;
  const p = state.profile;

  const upload = useRef<AbortController | null>(null);
  useEffect(() => () => upload.current?.abort(), [state.profileRevision]);
  const set = useCallback((patch: Partial<UserProfile>) => {
    const revision = crypto.randomUUID();
    update((s) => {
      const changedName = s.cvOwner && patch.name !== undefined && patch.name.trim() !== s.cvOwner;
      return { ...s, profile: { ...s.profile, ...patch }, profileSource: s.profileSource === "none" ? "manual" : s.profileSource, confirmed: false, profileRevision: revision,
        ...(changedName && { cvId: null, cvName: null, cvOwner: undefined }),
      };
    });
  }, [update]);

  useEffect(() => {
    const sample = params.get("sample");
    if (ready && sample && Object.hasOwn(SAMPLE_PROFILES, sample) && state.profileSource === "none" && !state.confirmed) loadSample(sample as keyof typeof SAMPLE_PROFILES);
  }, [ready, params, state.profileSource, state.confirmed, loadSample]);

  async function onFile(file: File) {
    if (file.type !== "application/pdf") return toast.error("Upload your CV as a PDF.");
    if (file.size > 5 * 1024 * 1024) return toast.error("That PDF is over 5 MB. Choose a smaller copy.");
    upload.current?.abort();
    const attempt = new AbortController();
    upload.current = attempt;
    const startingRevision = state.profileRevision;
    setParsingRevision(startingRevision);
    try {
      const fd = new FormData();
      fd.append("cv", file);
      const res = await fetch("/api/parse-cv", { method: "POST", body: fd, signal: attempt.signal });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      if (attempt.signal.aborted) return;
      const revision = crypto.randomUUID();
      const cvId = await storeCv(userId, { id: revision, file }).then(() => revision, () => null);
      if (attempt.signal.aborted) return;
      if (!cvId) toast.error("Your CV was parsed, but the attachment could not be saved.");
      update((s) => s.profileRevision !== startingRevision ? s : ({ ...s, profile: { ...s.profile, ...json.profile, preferences: s.profile.preferences, email: s.profile.email }, profileSource: "cv", confirmed: false, cvName: cvId ? file.name : null, cvId, cvOwner: undefined, profileRevision: revision }));
      toast.success(json.via === "rules" ? "CV read with the built-in rules. Check each group before you confirm." : "CV read. Check each group before you confirm.");
    } catch (e) {
      if (!attempt.signal.aborted) toast.error((e as Error).message || "Could not read that CV.");
    } finally {
      if (!attempt.signal.aborted) setParsingRevision(null);
    }
  }

  const canConfirm = Boolean(p.name.trim() && (p.colleges.length || p.pastCompanies.length) && p.interests.length);

  return (
    <div className="mx-auto max-w-[1280px]">
      <PageHeader title="Your background" sub="Knock ranks founders by what you share with them. It uses nothing until you confirm it." />

      <div className="grid gap-10 px-4 pb-16 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
        <section className="space-y-10">
          <div>
            <h2 className="text-[15px] font-semibold">Start from your CV</h2>
            <div className="mt-3">
              <CvDrop parsing={parsing} cvName={state.cvName} onFile={onFile} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-faded">
              Or look around as a sample student:
              <Button size="sm" onClick={() => loadSample("riya")}>Riya, IIT Madras</Button>
              <Button size="sm" onClick={() => loadSample("arjun")}>Arjun, BITS Pilani</Button>
            </div>
          </div>
          <div>
            <h2 className="text-[15px] font-semibold">Four things your CV may not say</h2>
            <div className="mt-4">
              <Questions p={p} set={set} />
            </div>
          </div>
        </section>

        <section aria-label="What we read" className="lg:sticky lg:top-6 lg:self-start">
          <WhatWeRead
            p={p}
            set={set}
            source={state.profileSource}
            canConfirm={canConfirm && !parsing && ready}
            onConfirm={() => {
              update((s) => ({ ...s, confirmed: true, cvOwner: s.cvId ? s.profile.name.trim() : undefined }));
              router.push("/app/founders");
            }}
          />
        </section>
      </div>
    </div>
  );
}
