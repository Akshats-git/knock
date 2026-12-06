import { clsx } from "clsx";
import { Check, X } from "lucide-react";
import type { coach } from "@/lib/draft";
import CountUp from "@/components/reactbits/CountUp";

export function CoachCard({ result }: { result: ReturnType<typeof coach> }) {
  const failing = result.checks.filter((c) => !c.pass);
  const tone = result.score >= 90 ? "text-verified" : result.score >= 70 ? "text-ink" : "text-postmark";
  return (
    <section className="rounded-xl bg-sheet p-4 shadow-panel">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[14px] font-semibold">Coach</h2>
        <span className={clsx("display tabular text-[34px] leading-none", tone)}><CountUp to={result.score} duration={0.8} /></span>
      </div>
      {failing.length === 0 ? (
        <p className="mt-2 flex items-center gap-2 text-[13px] text-faded">
          <Check size={14} className="shrink-0 text-verified" /> All {result.checks.length} checks pass.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {failing.map((c) => (
            <li key={c.id} className="flex gap-2 text-[13px]">
              <X size={14} className="mt-0.5 shrink-0 text-postmark" />
              <span>
                {c.label}
                <span className="block text-[12.5px] text-faded">{c.fix}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
