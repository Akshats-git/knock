"use client";

import { clsx } from "clsx";
import type { checkBody } from "@/lib/draft";
import ShinyText from "@/components/reactbits/ShinyText";

/** The letter text with each checked sentence wrapped: citation numbers, red underline when uncited, linked highlight on hover. */
export function AnnotatedBody({ body, checked, markers, hover, setHover }: { body: string; checked: ReturnType<typeof checkBody>; markers: Map<string, number>; hover: string[]; setHover: (ids: string[]) => void }) {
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
          <sup className="ml-0.5 font-sans text-[10.5px] font-semibold text-postmark">{[...new Set(s.factIds.map((id) => markers.get(id)))].sort((a, b) => a! - b!).join(",")}</sup>
        )}
      </span>,
    );
    cursor = at + s.text.length;
  });
  if (cursor < body.length) out.push(body.slice(cursor));
  return <>{out}</>;
}

export function LetterSkeleton({ model }: { model: string | null }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Writing draft">
      {[40, 95, 88, 92, 70, 85, 30].map((w, i) => (
        <div key={i} className="h-3.5 animate-pulse rounded-full bg-ink/8 motion-reduce:animate-none" style={{ width: `${w}%` }} />
      ))}
      <p className="pt-2 text-[13px]">
        <ShinyText text={model ? `Writing with ${model} on your machine. On a CPU this can take up to a minute.` : "Writing from your facts. Only sourced claims go in."} color="var(--ink-faded)" shineColor="var(--cobalt)" speed={2.2} />
      </p>
    </div>
  );
}
