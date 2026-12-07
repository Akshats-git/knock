"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import { PageHeader } from "@/components/app-shell/page-header";
import { ConfirmBar } from "@/components/background/confirm-bar";
import { CvUpload } from "@/components/background/cv-drop";
import { Details } from "@/components/background/details";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import { companies, contacts, facts, people } from "@/lib/data";
import { missingBackground } from "@/lib/background";
import { hasSharedGround, rankFounders } from "@/lib/score";
import { storeCv, useStore } from "@/lib/store";
import type { UserProfile } from "@/lib/types";

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export default function BackgroundPage() {
  const { userId, state, update, ready } = useStore();
  const router = useRouter();
  const [parsingRevision, setParsingRevision] = useState<string | null>(null);
  const parsing = parsingRevision === state.profileRevision;
  const p = state.profile;

  const upload = useRef<AbortController | null>(null);
  useEffect(() => () => upload.current?.abort(), []);

  // Edits apply in place and keep your drafts. Only a different sender name starts a new background,
  // because drafts already written are signed with the old one.
  const set = useCallback((patch: Partial<UserProfile>) => {
    if (upload.current) {
      upload.current.abort();
      upload.current = null;
      setParsingRevision(null);
      toast.info("CV import cancelled. Your edits are kept.");
    }
    update((s) => {
      const profile = { ...s.profile, ...patch };
      const renamed = patch.name !== undefined && !sameName(patch.name, s.profile.name);
      const leftCvOwner = renamed && s.cvOwner && !sameName(patch.name!, s.cvOwner);
      return {
        ...s,
        profile,
        confirmed: s.confirmed && !renamed && !missingBackground(profile),
        profileSource: s.profileSource === "none" ? "manual" : s.profileSource,
        ...(renamed && { profileRevision: crypto.randomUUID() }),
        ...(leftCvOwner && { cvId: null, cvName: null, cvOwner: undefined }),
      };
    });
  }, [update]);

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
      const cvId = crypto.randomUUID();
      const saved = await storeCv(userId, { id: cvId, file }, attempt.signal).then(() => true, () => false);
      if (attempt.signal.aborted) return;
      if (!saved) toast.error("Your CV was read, but the file could not be saved.");
      update((s) => {
        if (s.profileRevision !== startingRevision) return s;
        const parsedName: string = json.profile.name || s.profile.name;
        // The same person replacing their CV keeps their drafts; a different person starts fresh.
        const newSender = Boolean(s.profile.name.trim()) && !sameName(parsedName, s.profile.name);
        return {
          ...s,
          profile: { ...s.profile, ...json.profile, name: parsedName, preferences: s.profile.preferences, email: s.profile.email },
          profileSource: "cv",
          confirmed: false,
          cvName: saved ? file.name : null,
          cvId: saved ? cvId : null,
          cvOwner: undefined,
          ...(newSender && { profileRevision: crypto.randomUUID() }),
        };
      });
      toast.success("CV read. Check it, then confirm.");
    } catch (e) {
      if (!attempt.signal.aborted) toast.error((e as Error).message || "Could not read that CV.");
    } finally {
      if (upload.current === attempt) {
        upload.current = null;
        setParsingRevision(null);
      }
    }
  }

  const missing = parsing ? "Reading your CV…" : missingBackground(p);
  const canConfirm = !missing && !parsing && ready;
  const needsConfirmation = !state.confirmed || !canConfirm;
  const shared = useMemo(() => (needsConfirmation && canConfirm ? rankFounders(p, people, companies, facts, contacts, new Set(state.dismissed)).filter(hasSharedGround).length : 0), [p, canConfirm, needsConfirmation, state.dismissed]);

  if (!ready) return null;
  return (
    <div className="mx-auto max-w-[1080px] px-4 pb-10 md:px-10">
      <PageHeader title="Your background" sub="What Knock uses to rank founders and write your emails. Nothing is used until you confirm it." className="">
        {state.profileSource === "none" && !parsing && (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => set({ ...SAMPLE_PROFILES.riya, email: p.email })}>Use Riya’s sample profile</Button>
            <Button onClick={() => set({ ...SAMPLE_PROFILES.ayaan, email: p.email })}>Use Ayaan’s sample profile</Button>
          </div>
        )}
      </PageHeader>
      <CvUpload parsing={parsing} cvName={state.cvName} onFile={onFile} />
      <div aria-hidden className="mt-10 mb-6 flex items-end justify-center gap-2 text-ink">
        <span className="hand -rotate-3 text-[26px] leading-none">{state.cvName ? "check what we read" : "or fill it in yourself"}</span>
        <svg width="28" height="36" viewBox="0 0 28 36" fill="none" className="-mb-2">
          <path d="M6 2c10 8 14 18 8 30" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8 26l6 6 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Details p={p} set={set} />
      {needsConfirmation && (
        <ConfirmBar
          shared={shared}
          canConfirm={canConfirm}
          missing={missing}
          onConfirm={() => {
            if (!canConfirm) return;
            update((s) => missingBackground(s.profile) ? s : ({ ...s, confirmed: true, cvOwner: s.cvId ? s.profile.name.trim() : undefined }));
            router.push("/app/founders");
          }}
        />
      )}
    </div>
  );
}
