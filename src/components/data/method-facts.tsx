"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { Fact } from "@/lib/types";

type SourceFact = Fact & { subject?: string; source: string };

const pageSize = 8;
const pageButton = "inline-flex min-h-10 items-center gap-1 rounded-lg border border-rule px-2 text-xs font-medium hover:bg-inland disabled:opacity-45 disabled:hover:bg-transparent sm:px-3 sm:text-sm";
const checkedDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function MethodFacts({ facts }: { facts: SourceFact[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const results = useRef<HTMLDivElement>(null);
  const terms = query.toLowerCase().replaceAll("_", " ").trim().split(/\s+/).filter(Boolean);
  const matches = facts.filter(({ subject, type, value, source }) => {
    const text = `${subject ?? ""} ${type.replaceAll("_", " ")} ${value} ${source}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  const from = page * pageSize;
  const end = Math.min(from + pageSize, matches.length);
  const count = matches.length > 0 ? `${from + 1}–${end} of ${matches.length} facts` : "0 facts";

  function showPage(next: number) {
    setPage(next);
    results.current?.focus({ preventScroll: true });
    results.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div ref={results} tabIndex={-1} className="scroll-mt-24 overflow-hidden rounded-xl border border-rule bg-sheet">
      <div className="border-b border-rule bg-inland p-4 sm:p-5">
        <label htmlFor="method-fact-query" className="mb-2 block text-sm font-semibold">Search facts</label>
        <div className="flex max-w-md items-center gap-2 rounded-lg border border-rule bg-sheet px-3 focus-within:border-rose focus-within:ring-1 focus-within:ring-rose">
          <Search size={17} className="shrink-0 text-faded" aria-hidden />
          <input
            id="method-fact-query"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Try a founder, company, or source"
            data-ring="parent"
            className="h-11 min-w-0 flex-1 text-base outline-none placeholder:text-faded sm:text-sm"
          />
        </div>
      </div>
      {matches.length === 0 ? (
        <p className="px-4 py-8 text-sm text-faded sm:px-5">No matching facts. Try a different name, topic, or source.</p>
      ) : (
        <ul className="divide-y divide-rule-soft">
          {matches.slice(from, end).map((fact) => (
            <li key={fact.id}>
              <details className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3.5 hover:bg-inland sm:grid-cols-[minmax(0,148px)_minmax(0,1fr)_auto] sm:gap-x-5 sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block text-sm font-semibold">{fact.subject}</span>
                    <span className="block text-xs text-faded capitalize">{fact.type.replaceAll("_", " ")}</span>
                  </span>
                  <span className="col-start-1 row-start-2 text-sm leading-relaxed sm:col-start-2 sm:row-start-1">{fact.value}</span>
                  <ChevronDown size={16} aria-hidden className="col-start-2 row-span-2 row-start-1 text-rose-deep transition-transform group-open:rotate-180 sm:col-start-3 sm:row-span-1" />
                </summary>
                <div className="mx-4 mb-3.5 rounded-lg bg-inland px-4 py-3 sm:mx-5">
                  <blockquote className="border-l-2 border-rose/40 pl-3 text-sm leading-relaxed">{fact.excerpt}</blockquote>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-faded">
                    <a href={fact.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 font-medium break-all text-rose-deep underline decoration-rose/45 underline-offset-4 hover:decoration-current">
                      {fact.source} <ArrowUpRight size={13} aria-hidden className="shrink-0" />
                    </a>
                    <span>Checked <time dateTime={fact.checkedAt}>{checkedDate.format(new Date(fact.checkedAt))}</time></span>
                  </div>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule px-4 py-3 sm:px-5">
        <p className="tabular text-xs text-faded sm:text-sm" role="status">{count}</p>
        {matches.length > pageSize && (
          <nav aria-label="Source library pages" className="flex gap-1.5">
            <button className={pageButton} type="button" disabled={page === 0} onClick={() => showPage(page - 1)}><ChevronLeft size={15} aria-hidden /> Previous</button>
            <button className={pageButton} type="button" disabled={end === matches.length} onClick={() => showPage(page + 1)}>Next <ChevronRight size={15} aria-hidden /></button>
          </nav>
        )}
      </div>
    </div>
  );
}
