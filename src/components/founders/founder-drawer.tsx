"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ExternalLink, PenLine, X } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { Button, Chip, buttonCls } from "@/components/ui";
import { Monogram } from "./monogram";
import CountUp from "@/components/reactbits/CountUp";
import DecryptedText from "@/components/reactbits/DecryptedText";
import { EMAIL_BADGE, contactNextStep, factsFor, fmtDate, host } from "@/lib/data";
import { discoveryFit, monthsSince, type Ranked } from "@/lib/score";
import { useStore } from "@/lib/store";
import type { Fact } from "@/lib/types";

function FactRow({ f, highlight }: { f: Fact; highlight?: boolean }) {
  return (
    <li className={highlight ? "-mx-3 rounded-lg bg-highlight/70 px-3 py-3" : "py-3"}>
      <div className="text-[14px]">{f.value}</div>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-faded">
        <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline decoration-rule underline-offset-2 hover:text-ink">
          {host(f.sourceUrl)} <ExternalLink size={11} />
        </a>
        {f.type === "hiring" && <span>Checked {fmtDate(f.checkedAt)}</span>}
      </div>
      <blockquote className="mt-1.5 border-l-2 border-rule pl-3 font-serif text-[14px] leading-snug italic text-faded">“{f.excerpt}”</blockquote>
    </li>
  );
}

export function FounderDrawer({ row, onClose }: { row: Ranked | null; onClose: () => void }) {
  const reduce = useReducedMotion();
  const { state, setStage, update } = useStore();

  if (!row) return null;
  return (
    <Modal label={`${row.person.name}, ${row.company.name}`} className="justify-end" onClose={onClose}>
      <motion.aside
        className="flex w-full max-w-[540px] flex-col border-l-2 border-ink bg-sheet"
        initial={reduce ? { opacity: 0 } : { x: "100%" }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        transition={{ type: "tween", ease: [0.32, 0.72, 0, 1], duration: 0.28 }}
      >
        <DrawerBody row={row} onClose={onClose} />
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
    </Modal>
  );
}

function DrawerBody({ row, onClose }: { row: Ranked; onClose: () => void }) {
  const { person, company, common, fit, contact, hiring, projectMatch } = row;
  const personFacts = factsFor(`person:${person.id}`);
  const companyFacts = factsFor(`company:${company.id}`);
  const productFact = companyFacts.find(fact => fact.id === projectMatch?.factId);
  const proving = new Set(common.signals.flatMap((s) => s.factIds));
  const months = company.lastFunding && monthsSince(company.lastFunding.date);
  const emailStatus = contact?.status ?? "unchecked";
  const badge = EMAIL_BADGE[emailStatus];
  const next = contactNextStep(emailStatus, person.name, company.domain, hiring?.sourceUrl);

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
        <button autoFocus onClick={onClose} className="rounded-full p-2 text-faded hover:bg-rule-soft hover:text-ink" aria-label="Close">
          <X size={18} />
        </button>
      </div>

      <div className="space-y-9 px-6 py-6">
        <section>
          <h3 className="text-[14px] font-semibold">Why they rank here</h3>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[
              { k: "Common ground", v: common.score },
              { k: "Company fit", v: discoveryFit(row) },
              { k: "Reachability", v: Math.round(row.reach * 100) },
            ].map((x) => (
              <div key={x.k} className="rounded-xl bg-sheet px-2 py-3 shadow-[0_0_0_1.5px_var(--ink),3px_3px_0_var(--ink)]">
                <div className="display tabular text-[30px]"><CountUp to={x.v} duration={0.9} /></div>
                <div className="text-[11.5px] text-faded">{x.k}</div>
              </div>
            ))}
          </div>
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
          {projectMatch && productFact && (
            <div className="mt-3 rounded-xl bg-highlight/70 px-3 py-3 text-[13px]">
              <div className="flex justify-between gap-3 font-semibold">
                <span>Project fit</span>
                <span className="tabular">+{discoveryFit(row) - fit.score}</span>
              </div>
              <p className="mt-1"><strong>{projectMatch.projectName}</strong> · {projectMatch.detail}</p>
              <p className="mt-1">{productFact.value}.</p>
              <a href={productFact.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 underline">
                {host(productFact.sourceUrl)} <ExternalLink size={11} />
              </a>
            </div>
          )}
        </section>

        <section>
          <h3 className="text-[14px] font-semibold">Email</h3>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Chip tone={badge.tone}>{badge.label}</Chip>
            {contact?.pattern && <span className="text-[13px] text-faded">format <DecryptedText text={`${contact.pattern}${company.domain}`} animateOn="view" sequential revealDirection="start" speed={35} className="font-medium text-ink" encryptedClassName="text-rose" /></span>}
          </div>
          <p className="mt-1.5 text-[12.5px] text-faded">{badge.help}</p>
          {contact?.sourceUrl && (
            <p className="mt-1 text-[13px] text-faded">
              <a className="text-ink underline" href={contact.sourceUrl} target="_blank" rel="noreferrer">View published contact evidence</a>
              {contact.sourceCheckedAt && <> · Checked {fmtDate(contact.sourceCheckedAt)}</>}
            </p>
          )}
          {contact?.publisherCandidateUrl && !contact.sourceUrl && (
            <a className="mt-1 inline-block text-[13px] underline" href={contact.publisherCandidateUrl} target="_blank" rel="noreferrer">Review possible contact on company site</a>
          )}
          {contact?.mailboxChecks?.length || contact?.domainCheck ? (
            <details className="mt-2 text-[13px] text-faded">
              <summary className="cursor-pointer hover:text-ink">Verifier results · {fmtDate(contact.checkedAt)}</summary>
              <ul className="mt-1.5 space-y-1">
                {contact.domainCheck && <li>Domain · {contact.domainCheck.provider} · {contact.domainCheck.detail}</li>}
                {contact.mailboxChecks?.map((check, index) => (
                  <li key={index}>{check.pattern} · {check.provider} · {check.detail}{check.score != null && ` · score ${check.score}`}</li>
                ))}
              </ul>
            </details>
          ) : null}
          {next && (
            <div className="mt-3 rounded-lg bg-[#fff4d6] px-3.5 py-3 text-[13px]">
              <p>{next.text}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                <a className="underline" href={next.search} target="_blank" rel="noreferrer">Search for a published address</a>
                {next.hiringUrl && <a className="underline" href={next.hiringUrl} target="_blank" rel="noreferrer">Open the hiring page</a>}
              </div>
            </div>
          )}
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
              <Chip tone={months !== null && months >= 0 && months <= 6 ? "green" : "plain"}>
                {company.lastFunding.round} {company.lastFunding.amount}, {company.lastFunding.date}
              </Chip>
            )}
            {hiring && <a className="rounded-full focus-visible:outline" href={hiring.sourceUrl} target="_blank" rel="noreferrer"><Chip tone="green">View open role <ExternalLink size={11} /></Chip></a>}
            {company.yc && <Chip>YC {company.yc}</Chip>}
            <Chip>{company.city}</Chip>
          </div>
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
