"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ExternalLink, PenLine, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button, Chip, buttonCls } from "@/components/ui";
import { Monogram } from "./monogram";
import CountUp from "@/components/reactbits/CountUp";
import DecryptedText from "@/components/reactbits/DecryptedText";
import { EMAIL_BADGE, factsFor, fmtDate, host } from "@/lib/data";
import { monthsSince, type Ranked } from "@/lib/score";
import { useStore } from "@/lib/store";
import type { Fact } from "@/lib/types";
import { tagLabel } from "@/lib/taxonomy";

function FactRow({ f, highlight }: { f: Fact; highlight?: boolean }) {
  return (
    <li className={highlight ? "-mx-3 rounded-lg bg-highlight/70 px-3 py-3" : "py-3"}>
      <div className="text-[14px]">{f.value}</div>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-faded">
        <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline decoration-rule underline-offset-2 hover:text-ink">
          {host(f.sourceUrl)} <ExternalLink size={11} />
        </a>
        <span>checked {fmtDate(f.checkedAt)}</span>
      </div>
      <blockquote className="mt-1.5 border-l-2 border-rule pl-3 font-serif text-[14px] leading-snug italic text-faded">“{f.excerpt}”</blockquote>
    </li>
  );
}

export function FounderDrawer({ row, onClose }: { row: Ranked | null; onClose: () => void }) {
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const { state, setStage, update } = useStore();

  useEffect(() => {
    if (!row) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [row, onClose]);

  return (
    <AnimatePresence>
      {row && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 z-40 bg-ink/25 backdrop-blur-[1px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`${row.person.name}, ${row.company.name}`}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[540px] flex-col bg-sheet shadow-[-1px_0_0_var(--rule),-32px_0_64px_-32px_rgba(15,26,61,0.35)]"
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ type: "tween", ease: [0.32, 0.72, 0, 1], duration: 0.28 }}
          >
            <DrawerBody row={row} onClose={onClose} closeRef={closeRef} />
            <div className="flex flex-wrap items-center gap-2 border-t border-rule-soft bg-paper/60 px-6 py-3.5">
              <Link href={`/app/draft/${row.person.id}`} className={buttonCls("primary")}>
                <PenLine size={15} /> Draft email
              </Link>
              {!state.pipeline[row.person.id] && (
                <Button onClick={() => setStage(row.person.id, "shortlisted", "Shortlisted")}>Shortlist</Button>
              )}
              <Button
                variant="ghost"
                className="ml-auto"
                onClick={() => {
                  const id = row.person.id;
                  update((s) => ({ ...s, dismissed: [...s.dismissed, id] }));
                  onClose();
                  toast(`${row.person.name} is hidden from your list.`, {
                    action: { label: "Undo", onClick: () => update((s) => ({ ...s, dismissed: s.dismissed.filter((x) => x !== id) })) },
                  });
                }}
              >
                Not interested
              </Button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function DrawerBody({ row, onClose, closeRef }: { row: Ranked; onClose: () => void; closeRef: React.RefObject<HTMLButtonElement | null> }) {
  const { person, company, common, fit, contact } = row;
  const personFacts = factsFor(`person:${person.id}`);
  const companyFacts = factsFor(`company:${company.id}`);
  const proving = new Set(common.signals.flatMap((s) => s.factIds));
  const badge = EMAIL_BADGE[contact?.status ?? "not-found"];

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-rule-soft bg-sheet/95 px-6 py-5 backdrop-blur">
        <div className="flex min-w-0 items-center gap-3.5">
          <Monogram name={person.name} size={44} />
          <div className="min-w-0">
            <h2 className="display truncate text-[26px]">{person.name}</h2>
            <p className="truncate text-[13.5px] text-faded">
              {person.role}, {company.name}
            </p>
          </div>
        </div>
        <button ref={closeRef} onClick={onClose} className="rounded-full p-2 text-faded hover:bg-rule-soft hover:text-ink" aria-label="Close">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-9 px-6 py-6">
        <section>
          <h3 className="text-[14px] font-semibold">Why they rank here</h3>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[
              { k: "Common ground", v: common.score },
              { k: "Company fit", v: fit.score },
              { k: "Reachability", v: Math.round(row.reach * 100) },
            ].map((x) => (
              <div key={x.k} className="rounded-xl bg-cobalt-soft/60 px-2 py-3">
                <div className="display tabular text-[30px] text-cobalt-deep dark:text-cobalt"><CountUp to={x.v} duration={0.9} /></div>
                <div className="text-[11.5px] text-faded">{x.k}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-faded">Rank score {row.total} = 0.5 × common ground + 0.4 × fit + 0.1 × reachability.</p>
          {common.signals.length > 0 ? (
            <ul className="mt-3 space-y-1.5">
              {common.signals.map((s) => (
                <li key={s.label} className="flex items-baseline justify-between gap-3 text-[13.5px]">
                  <span>{s.detail}</span>
                  <span className="tabular shrink-0 text-faded">+{s === common.signals[0] ? s.points : 5}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[13.5px] text-faded">No shared ground found in their sourced facts. The email will lead with what you built instead.</p>
          )}
          <ul className="mt-3 space-y-1 border-t border-rule-soft pt-3">
            {fit.parts.map((p) => (
              <li key={p.label} className="flex items-baseline justify-between gap-3 text-[13px]">
                <span>
                  <span className="font-medium">{p.label}.</span> <span className="text-faded">{p.why}</span>
                </span>
                <span className="tabular shrink-0 text-faded">
                  {p.got}/{p.max}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-[14px] font-semibold">Email</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Chip tone={badge.tone}>{badge.label}</Chip>
            {contact?.pattern && <span className="text-[13px] text-faded">format <DecryptedText text={`${contact.pattern}${company.domain}`} animateOn="view" sequential revealDirection="start" speed={35} className="font-medium text-ink" encryptedClassName="text-cobalt" /></span>}
          </div>
          <p className="mt-1.5 text-[12.5px] text-faded">
            {badge.help} {contact?.method && `Method: ${contact.method}.`} {contact?.mxProvider && `Mail runs on ${contact.mxProvider.replace("-", " ")}.`}
          </p>
        </section>

        <section>
          <h3 className="text-[14px] font-semibold">About {person.name.split(" ")[0]}</h3>
          {personFacts.length ? (
            <ul className="mt-1 divide-y divide-rule-soft">
              {personFacts.map((f) => (
                <FactRow key={f.id} f={f} highlight={proving.has(f.id)} />
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-faded">No sourced facts yet.</p>
          )}
        </section>

        <section>
          <h3 className="text-[14px] font-semibold">{company.name}</h3>
          <p className="mt-1 text-[14px]">{company.description}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {company.lastFunding && (
              <Chip tone={monthsSince(company.lastFunding.date) <= 6 ? "green" : "plain"}>
                {company.lastFunding.round} {company.lastFunding.amount}, {company.lastFunding.date}
              </Chip>
            )}
            {company.hiring && <Chip tone="green">Hiring</Chip>}
            {company.yc && <Chip>YC {company.yc}</Chip>}
            <Chip>{company.city}</Chip>
            {company.remote && <Chip>Remote-friendly</Chip>}
            {company.sectorTags.map((t) => (
              <Chip key={t}>{tagLabel(t)}</Chip>
            ))}
          </div>
          <p className="mt-2 text-[12.5px] text-faded">Why it is in the list: {company.whySelected}</p>
          <ul className="mt-1 divide-y divide-rule-soft">
            {companyFacts.map((f) => (
              <FactRow key={f.id} f={f} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
