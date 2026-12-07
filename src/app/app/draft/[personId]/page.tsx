"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, PenLine } from "lucide-react";
import { clsx } from "clsx";
import { toast } from "sonner";
import { Button, Chip } from "@/components/ui";
import { Postmark } from "@/components/brand/postmark";
import { CoachCard } from "@/components/draft/coach-card";
import { DraftControls } from "@/components/draft/draft-controls";
import { FactsColumn } from "@/components/draft/facts-column";
import { AnnotatedBody, LetterSkeleton } from "@/components/draft/letter-body";
import { OpenInGmail } from "@/components/draft/open-in-gmail";
import { SendTest } from "@/components/draft/send-test";
import { useDraftSession } from "@/components/draft/use-draft-session";
import { Monogram } from "@/components/founders/monogram";
import { EMAIL_BADGE, companies, companyById, contacts, facts, people, personById } from "@/lib/data";
import { commonGround, groupFounders, rankForDiscovery, rankFounders } from "@/lib/score";
import { requestDraft } from "@/lib/drafting";
import { useQueue } from "@/lib/queue";
import { buildPack, checkBody, coach } from "@/lib/draft";
import { recordDraft, replySubject, withDraft, useStore, type AskMode, type Draft } from "@/lib/store";

type Kind = Draft["kind"];
const KIND_LABEL: Record<Kind, string> = { first: "First email", followup1: "Day 4 follow-up", followup2: "Day 9 follow-up" };

export default function DraftPageRoute() {
  return (
    <Suspense>
      <DraftForProfile />
    </Suspense>
  );
}

function DraftForProfile() {
  const { state } = useStore();
  const { personId } = useParams<{ personId: string }>();
  return <DraftSequence key={`${personId}:${state.profileRevision}`} />;
}

function DraftSequence() {
  const { userId, state } = useStore();
  const { personId } = useParams<{ personId: string }>();
  const mail = useDraftSession(userId);
  const queryKind = useSearchParams().get("kind");
  // Switch the editor in the click event. The router may publish the changed URL a render later.
  const [tab, setTab] = useState({ query: queryKind, selected: queryKind });
  if (tab.query !== queryKind) setTab({ query: queryKind, selected: queryKind });
  const requested = tab.selected;
  const kind = (requested === "followup1" || requested === "followup2") && state.drafts[personId]?.profileRevision === state.profileRevision ? requested : "first";
  function setKind(next: Kind) {
    setTab({ query: queryKind, selected: next });
    const url = new URL(window.location.href);
    if (next === "first") url.searchParams.delete("kind");
    else url.searchParams.set("kind", next);
    window.history.replaceState(null, "", url);
  }
  return <DraftPage key={kind} kind={kind} setKind={setKind} mail={mail} />;
}

function DraftPage({ kind, setKind, mail }: { kind: Kind; setKind: (k: Kind) => void; mail: ReturnType<typeof useDraftSession> }) {
  const { personId } = useParams<{ personId: string }>();
  const { state, update, setStage, ready } = useStore();
  const router = useRouter();
  const person = personById.get(personId);
  const company = person && companyById.get(person.companyId);
  const { queue } = useQueue();
  const batchReview = useSearchParams().get("review") === "1" && queue.ids.includes(personId);
  const key = kind === "first" ? personId : `${personId}:${kind}`;
  const saved = state.drafts[key];
  const draft = saved?.profileRevision === state.profileRevision ? saved : undefined;
  const first = state.drafts[personId]?.profileRevision === state.profileRevision ? state.drafts[personId] : undefined;

  const signals = useMemo(
    () => (person && company ? commonGround(state.profile, person, company, facts).signals.filter((s) => s.kind !== "city") : []),
    [state.profile, person, company],
  );
  const pack = useMemo(() => (person && company ? buildPack(state.profile, person, company, facts) : []), [state.profile, person, company]);

  const [hook, setHook] = useState<string | null>(null);
  const [ask, setAsk] = useState<AskMode>("internship");
  const [selected, setSelected] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const [rewrite, setRewrite] = useState<Draft | null>(null);
  const queued = kind === "first" && !saved && queue.running && queue.ids.includes(personId) && !queue.failed.includes(personId);
  const [failed, setFailed] = useState<string | null>(null); // key whose last automatic draft failed; no auto-retry
  const [editing, setEditing] = useState(false);
  const [hover, setHover] = useState<string[]>([]);
  const initialised = useRef(false);
  const llm = mail.session?.llm;

  // Defaults: lead with the strongest shared ground, every fact ticked.
  useEffect(() => {
    if (!ready || initialised.current || !person) return;
    initialised.current = true;
     
    const defaults = draft ?? first;
    setHook(defaults ? defaults.hook : signals[0]?.label ?? null);
    setAsk(defaults?.askMode ?? "internship");
    setSelected(new Set(defaults?.factIds ?? pack.map((p) => p.id)));
     
  }, [ready, person, draft, first, signals, pack]);

  const generate = useCallback(
    async (opts?: { keepEdits?: boolean }) => {
      if (!person || request.current && !request.current.signal.aborted) return;
      const controller = new AbortController();
      request.current = controller;
      setEditing(false);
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
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        // A follow-up replies in the first email's thread, so it carries that email's subject, whoever wrote it.
        if (kind !== "first" && first) d.subject = replySubject(first.subject);
        d.generatedSubject = d.subject;
        if (opts?.keepEdits && draft && (edited !== undefined || draft.subject !== draft.generatedSubject)) {
          setRewrite(d);
        } else {
          update((s) => s.drafts[key] === saved ? recordDraft(s, personId, key, d, state.profileRevision) : s);
        }
        setFailed(null);
      } catch (e) {
        if (controller.signal.aborted) return;
        setFailed(key);
        toast.error((e as Error).message || "Could not write a draft. Try again.");
      } finally {
        if (request.current === controller) {
          request.current = null;
          setBusy(false);
        }
      }
    },
    [person, draft, saved, state.profile, state.profileRevision, personId, hook, ask, kind, selected, first, update, key],
  );

  // First visit: write the first draft automatically.
  useEffect(() => {
    if (ready && initialised.current && selected && !saved && !busy && !queued && failed !== key && state.confirmed && (kind === "first" || first)) generate();
  }, [ready, selected, saved, busy, queued, failed, key, generate, state.confirmed, kind, first]);

  const setBody = (patch: Partial<Draft>) => update((s) => {
    const current = s.drafts[key];
    if (!current || !s.confirmed || current.profileRevision !== state.profileRevision || s.profileRevision !== state.profileRevision) return s;
    return withDraft(s, personId, key, { ...current, ...patch, testSentAt: undefined, testSentLabel: undefined, updatedAt: new Date().toISOString() });
  });

  const profileName = state.profile.name;
  const checked = useMemo(() => {
    if (!draft || !person) return [];
    const names = [profileName, person.name, person.name.split(" ")[0], profileName.split(" ")[0]];
    return checkBody(draft.body, pack, names, new Set(draft.factIds));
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
    () => {
      if (batchReview) return queue.done;
      if (!state.confirmed) return [];
      const ranked = rankForDiscovery(rankFounders(state.profile, people, companies, facts, contacts, new Set(state.dismissed)));
      return groupFounders(ranked).flat().map(r => r.person.id).filter(id => state.drafts[id]?.profileRevision === state.profileRevision);
    },
    [batchReview, queue.done, state.confirmed, state.profile, state.dismissed, state.drafts, state.profileRevision],
  );
  const at = reviewIds.indexOf(personId);
  const prevId = at > 0 ? reviewIds[at - 1] : null;
  const nextId = at >= 0 && at < reviewIds.length - 1 ? reviewIds[at + 1] : null;
  const prevHref = prevId && `/app/draft/${prevId}${batchReview ? "?review=1" : ""}`;
  const nextHref = nextId && `/app/draft/${nextId}${batchReview ? "?review=1" : ""}`;

  // Keyboard: E to edit, Escape to stop editing, J/K next/previous draft, S to send a test.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.defaultPrevented || e.repeat || document.querySelector('[role="dialog"], dialog[open]')) return;
      if (t.matches("input, textarea, select") || t.isContentEditable) {
        if (e.key === "Escape") setEditing(false);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "e" && draft) {
        e.preventDefault();
        setEditing(true);
      } else if (e.key === "j" && nextHref) router.push(nextHref);
      else if (e.key === "k" && prevHref) router.push(prevHref);
      else if (e.key === "s" && draft && !busy) {
        e.preventDefault();
        window.dispatchEvent(new Event("knock:send-test"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft, nextHref, prevHref, router, busy]);

  if (!ready) return null;
  if (!person || !company) return <Notice text="That founder is not in the list." href="/app/founders" cta="Back to founders" />;
  if (!state.confirmed) return <Notice text="Confirm your background before drafting." href="/app/background" cta="Go to your background" />;

  const contact = contacts.find((c) => c.personId === personId);
  const badge = EMAIL_BADGE[contact?.status ?? "unchecked"];
  const uncited = checked.filter((s) => s.badNumbers.length || (s.needsCitation && !s.factIds.length)).length;

  return (
    <div className="mx-auto max-w-[1280px] pb-16">
      <div className="flex items-center gap-3 px-4 pt-6 md:px-10 md:pt-8">
        <Link href="/app/founders" className="inline-flex items-center gap-1.5 text-[13px] text-faded transition-colors hover:text-ink">
          <ArrowLeft size={14} /> Founders
        </Link>
        {at >= 0 && reviewIds.length > 1 && (
          <span className="ml-auto flex shrink-0 items-center gap-1 text-[12.5px] text-faded">
            {prevHref && <Link href={prevHref} aria-label="Previous draft" className="rounded-full p-1.5 hover:bg-rule-soft hover:text-ink">
              <ChevronLeft size={15} />
            </Link>}
            <span className="tabular">Draft {at + 1} of {reviewIds.length}</span>
            {nextHref && <Link href={nextHref} aria-label="Next draft" className="rounded-full p-1.5 hover:bg-rule-soft hover:text-ink">
              <ChevronRight size={15} />
            </Link>}
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 px-4 pt-4 pb-6 md:px-10">
        <Monogram name={person.name} size={48} />
        <div className="min-w-0">
          <h1 className="display truncate text-[30px] md:text-[36px]">{person.name}</h1>
          <p className="truncate text-[14px] text-faded">{person.role}, {company.name}</p>
        </div>
      </div>

      <div className="grid gap-6 px-4 md:px-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        {/* The letter */}
        <section className="min-w-0">
          <div className="mb-3 inline-flex rounded-full bg-sheet p-1 shadow-panel" role="tablist" aria-label="Email in sequence">
            {(Object.keys(KIND_LABEL) as Kind[]).map((k) => {
              const item = state.pipeline[personId];
              const day = k === "followup1" ? "day4" : "day9";
              const pending = k !== "first" && item?.stage === "sent" && !item.followupsSent?.[day] && !item.followupsSent?.day9;
              const due = pending ? item.followups?.[day] : undefined;
              return (
                <button
                  key={k}
                  role="tab"
                  aria-selected={kind === k}
                  disabled={k !== "first" && !first}
                  onClick={() => {
                    setKind(k);
                    setEditing(false);
                  }}
                  className={clsx("rounded-full px-3.5 py-1.5 text-[13px] transition-colors duration-150 disabled:opacity-40", kind === k ? "bg-ink font-medium text-sheet" : "text-faded hover:text-ink")}
                >
                  {KIND_LABEL[k]}
                  {due && <span className="ml-1.5 text-[11.5px] opacity-70">due {new Date(due).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>}
                </button>
              );
            })}
          </div>

          <div className="relative overflow-hidden rounded-xl bg-inland shadow-lift">
            {draft?.testSentAt && !busy && <Postmark label={draft.testSentLabel ?? "Sent to you"} date={draft.testSentAt} replay={draft.testSentAt} />}
            <div className="border-b border-ink/8 px-5 py-4 text-[13.5px] sm:px-9">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="w-16 text-faded">To</span>
                <span className="font-medium">{person.name}</span>
                <Chip tone={badge.tone === "plain" ? "outline" : badge.tone} title={badge.help}>{badge.label}</Chip>
              </div>
              {(contact?.status === "catch-all" || contact?.status === "not-found") && (
                <p className="mt-1.5 pl-[76px] text-[12.5px] text-faded max-sm:pl-0">
                  {contact.status === "catch-all" ? "This address cannot be confirmed: a wrong guess would go unread, not bounce." : "The mail server rejected every format tried."}{" "}
                  The founder card links to a search for a published address.
                </p>
              )}
              <div className="mt-2 flex items-center gap-3">
                <label htmlFor="subject" className="w-16 shrink-0 text-faded">Subject</label>
                <input
                  id="subject"
                  value={draft?.subject ?? ""}
                  onChange={(e) => setBody({ subject: e.target.value })}
                  disabled={!draft || busy}
                  className="min-w-0 flex-1 rounded-md bg-transparent py-0.5 font-medium outline-none focus:bg-sheet/60"
                />
              </div>
            </div>

            <div className="relative min-h-[380px] px-5 py-6 sm:px-9 sm:py-7">
              {saved && !draft && !busy ? (
                <div>
                  <p className="font-medium">This draft needs a background review.</p>
                  <p className="my-3 text-sm">Write a fresh draft using your confirmed profile before sending.</p>
                  <details className="mb-4 text-sm"><summary>Read previous draft</summary><p>{saved.subject}</p><pre className="whitespace-pre-wrap font-serif">{saved.body}</pre></details>
                  <Button onClick={() => generate()}>Replace with current background</Button>
                </div>
              ) : !draft && !busy && failed === key ? (
                <p className="text-faded">The draft could not be written. Press Write draft to try again.</p>
              ) : !draft || busy ? (
                <LetterSkeleton model={llm?.ready ? llm.model : null} />
              ) : editing ? (
                <textarea
                  autoFocus
                  value={draft.body}
                  onChange={(e) => setBody({ body: e.target.value })}
                  aria-label="Email body"
                  className="ruled block min-h-[380px] w-full resize-none bg-transparent font-serif text-letter outline-none"
                  style={{ height: `${Math.max(380, draft.body.split("\n").length * 29 + draft.body.length / 2)}px` }}
                />
              ) : (
                <div className="ruled cursor-text font-serif text-letter whitespace-pre-wrap" onDoubleClick={() => setEditing(true)}>
                  <AnnotatedBody body={draft.body} checked={checked} markers={markers} hover={hover} setHover={setHover} />
                </div>
              )}
            </div>

            {draft && !busy && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-ink/8 px-5 py-2.5 text-[12px] text-faded sm:px-9">
                <span title={draft.replaced?.length ? draft.replaced.map((r) => `${r.slot}: ${r.reason}`).join("\n") : undefined}>
                  {draft.source === "llm" ? `Written by ${draft.model} on this machine` : "Written from a template with your facts"}
                  {draft.source === "llm" && draft.replaced?.length ? `, ${draft.replaced.length} sentence${draft.replaced.length > 1 ? "s" : ""} from the template` : ""}
                </span>
                <span className="ml-auto">{uncited ? <span className="font-medium text-postmark">{uncited} sentence{uncited > 1 ? "s" : ""} to review</span> : <span className="text-verified">Source checks passed</span>}</span>
              </div>
            )}
          </div>

          {rewrite && (
            <section aria-label="Review rewrite" className="mt-4 rounded-xl bg-sheet p-5 shadow-panel">
              <h2 className="font-semibold">Review the rewrite</h2>
              <p className="my-2 font-medium">{rewrite.subject}</p>
              <p className="whitespace-pre-wrap break-words font-serif">{rewrite.body}</p>
              <div className="mt-4 flex gap-2">
                <Button variant="primary" onClick={() => {
                  update(s => recordDraft(s, personId, key, rewrite, state.profileRevision));
                  setRewrite(null);
                }}>Use rewrite</Button>
                <Button onClick={() => setRewrite(null)}>Keep my edits</Button>
              </div>
            </section>
          )}
          {draft && !busy && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <SendTest personId={personId} subject={draft.subject} body={draft.body} kind={kind} disabled={busy} {...mail} />
              <Button onClick={() => setEditing((v) => !v)}>
                <PenLine size={15} /> {editing ? "Done editing" : "Edit"}
              </Button>
              <OpenInGmail subject={draft.subject} body={draft.body} email={mail.session?.email ?? null} />
              {kind !== "first" && state.pipeline[personId]?.stage === "sent" && (
                <Button variant="ghost" disabled={Boolean(state.pipeline[personId].followupsSent?.[kind === "followup1" ? "day4" : "day9"])} onClick={() => {
                  const when = kind === "followup1" ? "day4" : "day9";
                  const at = new Date().toISOString();
                  update(s => {
                    const item = s.pipeline[personId];
                    if (item?.stage !== "sent" || item.followupsSent?.[when]) return s;
                    return { ...s, pipeline: { ...s.pipeline, [personId]: { ...item, followupsSent: { ...item.followupsSent, [when]: at }, events: [...item.events, { at, what: `${KIND_LABEL[kind]} sent` }] } } };
                  });
                }}>{state.pipeline[personId].followupsSent?.[kind === "followup1" ? "day4" : "day9"] ? "Follow-up marked as sent" : "Mark follow-up as sent"}</Button>
              )}
              {kind === "first" && !["sent", "replied", "call", "closed"].includes(state.pipeline[personId]?.stage ?? "") && (
                <Button variant="ghost" className="ml-auto" onClick={() => { setStage(personId, "sent", "Marked as sent"); toast.success("Marked as sent. Follow-ups are due on day 4 and day 9."); }}>
                  Mark as sent
                </Button>
              )}
            </div>
          )}
        </section>

        {/* Controls and facts */}
        <aside className="space-y-4">
          <DraftControls
            signals={signals}
            hook={hook}
            setHook={setHook}
            ask={ask}
            setAsk={setAsk}
            busy={busy || queued}
            canWrite={!rewrite && (kind === "first" || Boolean(first))}
            hasDraft={Boolean(draft)}
            onGenerate={() => generate({ keepEdits: true })}
          />
          {coachRes && <CoachCard result={coachRes} />}
          <div className="rounded-xl bg-sheet p-4 shadow-panel">
            <FactsColumn pack={pack} selected={selected} setSelected={setSelected} markers={markers} hover={hover} setHover={setHover} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Notice({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="mx-4 mt-10 rounded-xl bg-sheet px-6 py-14 text-center shadow-panel md:mx-10">
      <p className="text-[15px]">{text}</p>
      <Link href={href} className="mt-4 inline-block font-medium underline decoration-rule underline-offset-4 hover:decoration-ink">{cta}</Link>
    </div>
  );
}
