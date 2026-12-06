"use client";

import { clsx } from "clsx";
import { ExternalLink } from "lucide-react";
import type { PackFact } from "@/lib/draft";

/** Every fact the writer may use, grouped by whose it is. Unticking one keeps it out of the next draft. */
export function FactsColumn({ pack, selected, setSelected, markers, hover, setHover }: { pack: PackFact[]; selected: Set<string> | null; setSelected: (s: Set<string>) => void; markers: Map<string, number>; hover: string[]; setHover: (ids: string[]) => void }) {
  const groups: { who: PackFact["who"]; title: string }[] = [
    { who: "you", title: "About you" },
    { who: "founder", title: "About the founder" },
    { who: "company", title: "About the company" },
  ];
  return (
    <section>
      <h2 className="text-[14px] font-semibold">Facts the writer may use</h2>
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
                  <li key={p.id} onMouseEnter={() => setHover([p.id])} onMouseLeave={() => setHover([])} className={clsx("flex items-start gap-2.5 rounded-lg px-2 py-1.5 transition-colors duration-150", lit && "bg-highlight")}>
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
                    {n && <span className="tabular flex size-5 shrink-0 items-center justify-center rounded-full bg-postmark/10 text-[10.5px] font-semibold text-postmark">{n}</span>}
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
