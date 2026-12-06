"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Copy, ExternalLink, Loader2, PenLine, RefreshCw, X } from "lucide-react";
import { clsx } from "clsx";
import { toast } from "sonner";
import { Button, Chip, Kbd } from "@/components/ui";
import { Postmark, SendTest } from "@/components/send";
import { EMAIL_BADGE, companies, companyById, contacts, facts, people, personById } from "@/lib/data";
import { commonGround, rankFounders } from "@/lib/score";
import { requestDraft } from "@/lib/drafting";
import { ASK_LABEL, buildPack, checkBody, coach, gmailComposeUrl, type PackFact } from "@/lib/draft";
import { useStore, type AskMode, type Draft } from "@/lib/store";

type Kind = Draft["kind"];
const KIND_LABEL: Record<Kind, string> = { first: "First email", followup1: "Day 4 follow-up", followup2: "Day 9 follow-up" };

export default function DraftPageRoute() {
  return (
    <Suspense>
      <DraftPage />
    </Suspense>
  );
}

function DraftPage() {
  const { personId } = useParams<{ personId: string }>();
  const { state, update, setStage, ready } = useStore();
  const router = useRouter();
  const person = personById.get(personId);
  const company = person && companyById.get(person.companyId);
  const [kind, setKind] = useState<Kind>("first");
  const key = kind === "first" ? personId : `${personId}:${kind}`;
  const draft = state.drafts[key];
  const first = state.drafts[personId];

  const signals = useMemo(
    () => (person && company ? commonGround(state.profile, person, company, facts).signals.filter((s) => s.kind !== "city") : []),
    [state.profile, person, company],
  );
  const pack = useMemo(() => (person && company ? buildPack(state.profile, person, company, facts) : []), [state.profile, person, company]);

  const [hook, setHook] = useState<string | null>(null);
  const [ask, setAsk] = useState<AskMode>("internship");
  const [selected, setSelected] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null); // key whose last automatic draft failed; no auto-retry
  const [editing, setEditing] = useState(false);
  const [hover, setHover] = useState<string[]>([]);
  const initialised = useRef(false);
  const [llm, setLlm] = useState<{ running: boolean; ready: boolean; model: string } | null>(null);
  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then((j) => setLlm(j.llm)).catch(() => {});
  }, []);

  // Defaults: lead with the strongest shared ground, every fact ticked.
  useEffect(() => {
    if (!ready || initialised.current || !person) return;
    initialised.current = true;
     
    setHook(first?.hook ?? signals[0]?.label ?? null);
    setAsk(first?.askMode ?? "internship");
    setSelected(new Set(first?.factIds ?? pack.map((p) => p.id)));
     
  }, [ready, person, first, signals, pack]);

  const generate = useCallback(
    async (opts?: { keepEdits?: boolean }) => {
      if (!person) return;
      setBusy(true);
      try {
        const edited = draft && draft.body !== draft.generatedBody ? draft.body : undefined;
        const d = await requestDraft({
          profile: state.profile,
          personId,
          hook,
          ask,
          kind,
          selected: selected ? [...selected] : undefined,
          edits: opts?.keepEdits ? edited : undefined,
          firstEmail: kind !== "first" ? first?.body : undefined,
        });
        // A follow-up replies in the first email's thread, so it carries that email's subject, whoever wrote it.
        if (kind !== "first" && first?.subject) d.subject = `Re: ${first.subject.replace(/^Re:\s*/i, "")}`;
        update((s) => ({ ...s, drafts: { ...s.drafts, [key]: d } }));
        setFailed(null);
        const stage = state.pipeline[personId]?.stage;
        if (kind === "first" && (!stage || stage === "shortlisted")) setStage(personId, "drafted", "Drafted first email");
      } catch (e) {
        setFailed(key);
        toast.error((e as Error).message || "Could not write a draft. Try again.");
      } finally {
        setBusy(false);
      }
    },
    [person, draft, state.profile, state.pipeline, personId, hook, ask, kind, selected, first, update, key, setStage],
  );

  // First visit: write the first draft automatically.
  useEffect(() => {
    if (ready && initialised.current && selected && !draft && !busy && failed !== key && state.confirmed && (kind === "first" || first)) generate();
  }, [ready, selected, draft, busy, failed, key, generate, state.confirmed, kind, first]);

  const setBody = (patch: Partial<Draft>) => update((s) => ({ ...s, drafts: { ...s.drafts, [key]: { ...s.drafts[key], ...patch, updatedAt: new Date().toISOString() } } }));

  const profileName = state.profile.name;
  const checked = useMemo(() => {
    if (!draft || !person) return [];
    const names = [profileName, person.name, person.name.split(" ")[0], profileName.split(" ")[0]];
    return checkBody(draft.body, pack, draft.claims, names);
  }, [draft, pack, person, profileName]);
  const hookSignal = signals.find((s) => s.label === hook);
  const coachRes = draft ? coach(draft.subject, draft.body, checked, kind === "first" && hookSignal ? [hookSignal.label.replace(/^(Ex-|From )/, "")] : [], kind) : null;

  // Number each cited fact by first appearance.
  const markers = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of checked) for (const id of s.factIds) if (!m.has(id)) m.set(id, m.size + 1);
    return m;
  }, [checked]);

  // Review list: every founder with a first draft, in the user's rank order. J/K move through it.
  const reviewIds = useMemo(
    () => (state.confirmed ? rankFounders(state.profile, people, companies, facts, contacts, new Set(state.dismissed)).map((r) => r.person.id).filter((id) => state.drafts[id]) : []),
    [state.confirmed, state.profile, state.dismissed, state.drafts],
  );
  const at = reviewIds.indexOf(personId);
  const prevId = at > 0 ? reviewIds[at - 1] : null;
  const nextId = at >= 0 && at < reviewIds.length - 1 ? reviewIds[at + 1] : null;

  // Keyboard: E to edit, Escape to stop editing, J/K next/previous draft, S to send a test.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable) {
        if (e.key === "Escape") setEditing(false);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "e" && draft) {
        e.preventDefault();
        setEditing(true);
      } else if (e.key === "j" && nextId) router.push(`/app/draft/${nextId}`);
      else if (e.key === "k" && prevId) router.push(`/app/draft/${prevId}`);
      else if (e.key === "s" && draft && !busy) {
        e.preventDefault();
        window.dispatchEvent(new Event("knock:send-test"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft, nextId, prevId, router, busy]);

  if (!ready) return null;
  if (!person || !company) return <p className="p-8">That founder is not in the list. <Link className="underline" href="/app/founders">Back to founders</Link></p>;
  if (!state.confirmed)
    return (
      <p className="p-8">
        Confirm your background before drafting. <Link className="underline" href="/app/background">Go to your background</Link>
      </p>
    );

  const contact = contacts.find((c) => c.personId === personId);
  const badge = EMAIL_BADGE[contact?.status ?? "not-found"];
  const uncited = checked.filter((s) => s.needsCitation && s.factIds.length === 0).length;

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 border-b border-rule px-4 py-3 md:px-8">
        <Link href="/app/founders" className="inline-flex items-center gap-1 text-[13px] text-faded hover:text-ink">
          <ArrowLeft size={14} /> Founders
        </Link>
        <span className="text-rule">/</span>
        <span className="truncate text-[13px]">
          {person.name}, {company.name}
        </span>
        {at >= 0 && reviewIds.length > 1 && (
          <span className="ml-auto flex shrink-0 items-center gap-1 text-[12.5px] text-faded">
            <Link href={prevId ? `/app/draft/${prevId}` : "#"} aria-disabled={!prevId} aria-label="Previous draft" className={clsx("rounded p-1 hover:bg-rule-soft hover:text-ink", !prevId && "pointer-events-none opacity-40")}>
              <ChevronLeft size={15} />
            </Link>
            <span className="tabular">Draft {at + 1} of {reviewIds.length}</span>
            <Link href={nextId ? `/app/draft/${nextId}` : "#"} aria-disabled={!nextId} aria-label="Next draft" className={clsx("rounded p-1 hover:bg-rule-soft hover:text-ink", !nextId && "pointer-events-none opacity-40")}>
              <ChevronRight size={15} />
            </Link>
            <span className="hidden sm:inline"><Kbd>K</Kbd> <Kbd>J</Kbd></span>
          </span>
        )}
      </div>

      <div className="grid gap-6 px-4 py-6 md:px-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8">
        {/* Left: controls and facts */}
        <aside className="order-2 space-y-6 lg:order-1">
          <section>
            <h2 className="text-[13px] font-semibold">Lead with</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {signals.map((s) => (
                <Seg key={s.label} on={hook === s.label} onClick={() => setHook(s.label)}>{s.label}</Seg>
              ))}
              <Seg on={hook === null} onClick={() => setHook(null)}>What I built</Seg>
            </div>
            <h2 className="mt-4 text-[13px] font-semibold">Ask for</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(Object.keys(ASK_LABEL) as AskMode[]).map((a) => (
                <Seg key={a} on={ask === a} onClick={() => setAsk(a)}>{ASK_LABEL[a]}</Seg>
              ))}
            </div>
            <Button className="mt-4 w-full" onClick={() => generate({ keepEdits: true })} disabled={busy || (kind !== "first" && !first)}>
              {busy ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" /> : <RefreshCw size={15} />}
              {draft ? "Regenerate" : "Write draft"}
            </Button>
            {draft && draft.body !== draft.generatedBody && <p className="mt-1.5 text-[12px] text-faded">Your edits are kept as constraints when you regenerate.</p>}
            {llm && (
              <p className="mt-2 text-[12px] text-faded">
                {llm.ready ? (
                  <>Writer: {llm.model}, an open model running on this machine through Ollama.</>
                ) : llm.running ? (
                  <>Ollama is running but {llm.model} is not pulled. Run <code className="rounded bg-rule-soft px-1">ollama pull {llm.model}</code>; until then drafts use the template.</>
                ) : (
                  <>Ollama is not running, so drafts use the template. Start it with <code className="rounded bg-rule-soft px-1">ollama serve</code>.</>
                )}
              </p>
            )}
          </section>

          {coachRes && (
            <section className="rounded-lg bg-sheet p-3 shadow-[0_0_0_1px_var(--rule)]">
              <div className="flex items-baseline justify-between">
                <h2 className="text-[13px] font-semibold">Coach</h2>
                <span className={clsx("tabular text-xl font-semibold", coachRes.score >= 90 ? "text-verified" : coachRes.score >= 70 ? "text-ink" : "text-postmark")}>{coachRes.score}</span>
              </div>
              <ul className="mt-2 space-y-1.5">
                {coachRes.checks.map((c) => (
                  <li key={c.id} className="flex gap-2 text-[12.5px]">
                    {c.pass ? <Check size={14} className="mt-0.5 shrink-0 text-verified" /> : <X size={14} className="mt-0.5 shrink-0 text-postmark" />}
                    <span>
                      <span className={c.pass ? "text-faded" : ""}>{c.label}</span>
                      {!c.pass && <span className="block text-faded">{c.fix}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11.5px] text-faded">{coachRes.words} words in the body.</p>
            </section>
          )}

          <FactsColumn pack={pack} selected={selected} setSelected={setSelected} markers={markers} hover={hover} setHover={setHover} />
        </aside>

        {/* Right: the letter */}
        <section className="order-1 min-w-0 lg:order-2">
          <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Email in sequence">
            {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={kind === k}
                disabled={k !== "first" && !first}
                onClick={() => {
                  setKind(k);
                  setEditing(false);
                }}
                className={clsx(
                  "rounded-md px-2.5 py-1 text-[13px] disabled:opacity-40",
                  kind === k ? "bg-sheet font-medium shadow-[0_0_0_1px_var(--rule)]" : "text-faded hover:text-ink",
                )}
              >
                {KIND_LABEL[k]}
                {k !== "first" && state.pipeline[personId]?.followups?.[k === "followup1" ? "day4" : "day9"] && (
                  <span className="ml-1.5 text-[11.5px] text-faded">due {new Date(state.pipeline[personId]!.followups![k === "followup1" ? "day4" : "day9"]!).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                )}
              </button>
            ))}
          </div>

          <div className="relative overflow-hidden rounded-[3px] bg-sheet shadow-[0_0_0_1px_var(--rule),0_18px_40px_-28px_rgba(28,43,75,0.45)]">
            <div className="airmail-edge h-1.5 opacity-80" aria-hidden />
            {draft?.testSentAt && !busy && <Postmark label={draft.testSentLabel ?? "Sent to you"} date={draft.testSentAt} replay={draft.testSentAt} />}
            <div className="border-b border-rule-soft px-5 py-3 text-[13px] sm:px-8">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="w-14 text-faded">To</span>
                <span className="font-medium">{person.name}</span>
                <Chip tone={badge.tone} title={badge.help}>{badge.label}</Chip>
                <span className="text-[12px] text-faded">address withheld in test mode</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <label htmlFor="subject" className="w-14 text-faded">Subject</label>
                <input
                  id="subject"
                  value={draft?.subject ?? ""}
                  onChange={(e) => setBody({ subject: e.target.value })}
                  disabled={!draft}
                  className="min-w-0 flex-1 bg-transparent py-0.5 font-medium outline-none"
                />
              </div>
            </div>

            <div className="relative min-h-[360px] px-5 py-5 sm:px-8 sm:py-6">
              {!draft && !busy && failed === key ? (
                <p className="text-faded">The draft could not be written. Press Write draft to try again.</p>
              ) : !draft || busy ? (
                <LetterSkeleton model={llm?.ready ? llm.model : null} />
              ) : editing ? (
                <textarea
                  autoFocus
                  value={draft.body}
                  onChange={(e) => setBody({ body: e.target.value })}
                  onBlur={() => setEditing(false)}
                  aria-label="Email body"
                  className="ruled block min-h-[360px] w-full resize-none font-serif text-letter outline-none"
                  style={{ height: `${Math.max(360, draft.body.split("\n").length * 28 + draft.body.length / 2)}px` }}
                />
              ) : (
                <div
                  className="ruled cursor-text font-serif text-letter whitespace-pre-wrap"
                  onDoubleClick={() => setEditing(true)}
                >
                  <AnnotatedBody body={draft.body} checked={checked} markers={markers} hover={hover} setHover={setHover} />
                </div>
              )}
            </div>

            {draft && !busy && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-rule-soft px-5 py-2 text-[12px] text-faded sm:px-8">
                <span title={draft.replaced?.length ? draft.replaced.map((r) => `${r.slot}: ${r.reason}`).join("\n") : undefined}>
                  {draft.source === "llm" ? `Written by ${draft.model}, locally through Ollama` : "Written from a template with your facts"}
                  {draft.source === "llm" && draft.replaced?.length ? `; ${draft.replaced.length} sentence${draft.replaced.length > 1 ? "s" : ""} from the template` : ""}
                </span>
                <span>{uncited ? <span className="text-postmark">{uncited} uncited sentence{uncited > 1 ? "s" : ""}</span> : "Every claim has a source"}</span>
                <span className="ml-auto hidden sm:inline">
                  {editing ? <>Press <Kbd>Esc</Kbd> to finish</> : <><Kbd>E</Kbd> edit · <Kbd>S</Kbd> send test · double-click to edit</>}
                </span>
              </div>
            )}
          </div>

          {draft && (
            <div className="mt-4 flex flex-wrap items-start gap-2">
              <SendTest personId={personId} subject={draft.subject} body={draft.body} kind={kind} disabled={busy} />
              <Button onClick={() => setEditing((v) => !v)}>
                <PenLine size={15} /> {editing ? "Done editing" : "Edit"}
              </Button>
              <OpenInGmail subject={draft.subject} body={draft.body} />
              <Button
                variant="ghost"
                onClick={async () => {
                  await navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
                  toast.success("Copied subject and body.");
                }}
              >
                <Copy size={15} /> Copy
              </Button>
              {kind === "first" && !["sent", "replied", "call", "closed"].includes(state.pipeline[personId]?.stage ?? "") && (
                <Button variant="ghost" onClick={() => { setStage(personId, "sent", "Marked as sent"); toast.success("Marked as sent. Follow-ups are due on day 4 and day 9."); }}>
                  Mark as sent
                </Button>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function OpenInGmail({ subject, body }: { subject: string; body: string }) {
  const [me, setMe] = useState("");
  useEffect(() => {
    fetch("/api/session").then((r) => r.json()).then((j) => setMe(j.email ?? "")).catch(() => {});
  }, []);
  return (
    <a href={gmailComposeUrl(me, subject, body)} target="_blank" rel="noreferrer" title="Opens Gmail compose. In test mode the To line is your own address.">
      <Button tabIndex={-1}>
        <ExternalLink size={15} /> Open in Gmail
      </Button>
    </a>
  );
}

function Seg({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={clsx("rounded-full px-2.5 py-1 text-[12.5px] transition-colors duration-150", on ? "bg-ink text-sheet" : "bg-sheet text-faded shadow-[0_0_0_1px_var(--rule)] hover:text-ink")}>
      {children}
    </button>
  );
}

function AnnotatedBody({ body, checked, markers, hover, setHover }: { body: string; checked: ReturnType<typeof checkBody>; markers: Map<string, number>; hover: string[]; setHover: (ids: string[]) => void }) {
  // Walk the body, wrapping each checked sentence where it appears.
  const out: React.ReactNode[] = [];
  let cursor = 0;
  checked.forEach((s, i) => {
    const at = body.indexOf(s.text, cursor);
    if (at < 0) return;
    if (at > cursor) out.push(body.slice(cursor, at));
    const uncited = s.needsCitation && s.factIds.length === 0;
    const lit = hover.length > 0 && s.factIds.some((id) => hover.includes(id));
    out.push(
      <span
        key={i}
        onMouseEnter={() => s.factIds.length && setHover(s.factIds)}
        onMouseLeave={() => setHover([])}
        className={clsx("rounded-sm transition-colors duration-150", uncited && "uncited", lit && "bg-highlight", s.badNumbers.length > 0 && "uncited")}
        title={uncited ? "No source. Tie this to a fact or cut it." : s.badNumbers.length ? `Unsourced number: ${s.badNumbers.join(", ")}` : undefined}
      >
        {s.text}
        {s.factIds.length > 0 && (
          <sup className="ml-0.5 font-sans text-[10px] font-semibold text-faded">{[...new Set(s.factIds.map((id) => markers.get(id)))].sort((a, b) => a! - b!).join(",")}</sup>
        )}
      </span>,
    );
    cursor = at + s.text.length;
  });
  if (cursor < body.length) out.push(body.slice(cursor));
  return <>{out}</>;
}

function FactsColumn({ pack, selected, setSelected, markers, hover, setHover }: { pack: PackFact[]; selected: Set<string> | null; setSelected: (s: Set<string>) => void; markers: Map<string, number>; hover: string[]; setHover: (ids: string[]) => void }) {
  const groups: { who: PackFact["who"]; title: string }[] = [
    { who: "you", title: "About you" },
    { who: "founder", title: "About the founder" },
    { who: "company", title: "About the company" },
  ];
  return (
    <section>
      <h2 className="text-[13px] font-semibold">Facts the writer may use</h2>
      <p className="mt-0.5 text-[12px] text-faded">Untick a fact to keep it out of the next draft.</p>
      {groups.map((g) => {
        const items = pack.filter((p) => p.who === g.who);
        if (!items.length) return null;
        return (
          <div key={g.who} className="mt-3">
            <div className="text-[12px] text-faded">{g.title}</div>
            <ul className="mt-1 space-y-0.5">
              {items.map((p) => {
                const n = markers.get(p.id);
                const lit = hover.includes(p.id);
                return (
                  <li key={p.id} onMouseEnter={() => setHover([p.id])} onMouseLeave={() => setHover([])} className={clsx("flex items-start gap-2 rounded-md px-1.5 py-1 transition-colors duration-150", lit && "bg-highlight")}>
                    <input
                      type="checkbox"
                      className="mt-1 accent-[var(--ink)]"
                      checked={selected?.has(p.id) ?? true}
                      aria-label={`Use: ${p.label}`}
                      onChange={(e) => {
                        const next = new Set(selected ?? pack.map((x) => x.id));
                        if (e.target.checked) next.add(p.id);
                        else next.delete(p.id);
                        setSelected(next);
                      }}
                    />
                    <span className="min-w-0 flex-1 text-[13px] leading-snug">
                      {p.label}
                      {p.sourceUrl && (
                        <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="ml-1 inline-flex align-baseline text-faded hover:text-ink" aria-label="Open source">
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </span>
                    {n && <span className="tabular rounded bg-ink px-1 text-[10.5px] font-semibold text-sheet">{n}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

function LetterSkeleton({ model }: { model: string | null }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Writing draft">
      {[40, 95, 88, 92, 70, 85, 30].map((w, i) => (
        <div key={i} className="h-3.5 animate-pulse rounded bg-rule-soft motion-reduce:animate-none" style={{ width: `${w}%` }} />
      ))}
      <p className="pt-2 text-[12.5px] text-faded">
        {model ? `Writing with ${model} on your machine. On a CPU this can take up to a minute.` : "Writing from your facts. Only sourced claims go in."}
      </p>
    </div>
  );
}
