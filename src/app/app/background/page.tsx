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
  const { userId, state, update, ready } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [parsing, setParsing] = useState(false);
  const p = state.profile;

  const upload = useRef(0);
  const set = useCallback((patch: Partial<UserProfile>) => {
    const revision = crypto.randomUUID();
    update((s) => {
      const changedName = s.cvOwner && patch.name !== undefined && patch.name.trim() !== s.cvOwner;
      return { ...s, profile: { ...s.profile, ...patch }, confirmed: false, profileRevision: revision,
        ...(changedName && { cvId: null, cvName: null, cvOwner: undefined }),
      };
    });
  }, [update]);

  const loadSample = useCallback((key: keyof typeof SAMPLE_PROFILES) => {
    upload.current++;
    const revision = crypto.randomUUID();
    update((s) => ({ ...s, profile: { ...SAMPLE_PROFILES[key], email: s.profile.email }, profileSource: "sample", confirmed: false, cvName: null, cvId: null, cvOwner: undefined, profileRevision: revision }));
    void storeCv(userId, null).catch(() => {});
  }, [update, userId]);

  useEffect(() => {
    const sample = params.get("sample");
    if (ready && sample && sample in SAMPLE_PROFILES && state.profileSource === "none") loadSample(sample as keyof typeof SAMPLE_PROFILES);
  }, [ready, params, state.profileSource, loadSample]);

  async function onFile(file: File) {
    if (file.type !== "application/pdf") return toast.error("Upload your CV as a PDF.");
    const attempt = ++upload.current;
    setParsing(true);
    try {
      const fd = new FormData();
      fd.append("cv", file);
      const res = await fetch("/api/parse-cv", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      if (attempt !== upload.current) return;
      const revision = crypto.randomUUID();
      const cvId = await storeCv(userId, { id: revision, file }).then(() => revision, () => null);
      if (attempt !== upload.current) return;
      if (!cvId) toast.error("Your CV was parsed, but the attachment could not be saved.");
      update((s) => ({ ...s, profile: { ...s.profile, ...json.profile, preferences: s.profile.preferences, email: s.profile.email }, profileSource: "cv", confirmed: false, cvName: cvId ? file.name : null, cvId, cvOwner: undefined, profileRevision: revision }));
      toast.success(json.via === "rules" ? "CV read with the built-in rules. Check each group before you confirm." : "CV read. Check each group before you confirm.");
    } catch (e) {
      if (attempt === upload.current) toast.error((e as Error).message || "Could not read that CV.");
    } finally {
      if (attempt === upload.current) setParsing(false);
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
              <Button size="sm" onClick={() => { loadSample("riya"); setParsing(false); }}>Riya, IIT Madras</Button>
              <Button size="sm" onClick={() => { loadSample("arjun"); setParsing(false); }}>Arjun, BITS Pilani</Button>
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
            canConfirm={canConfirm}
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
