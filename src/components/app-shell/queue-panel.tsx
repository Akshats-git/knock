"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Check, Loader2, X } from "lucide-react";
import { Button, buttonCls } from "@/components/ui";
import { personById } from "@/lib/data";
import { useQueue } from "@/lib/queue";

/** Floating progress for the review queue and a link into batch review. */
export function QueuePanel() {
  const { queue, stop, clear } = useQueue();
  const reviewing = useSearchParams().get("review") === "1";
  const reduce = useReducedMotion();
  const total = queue.ids.length;
  const finished = queue.done.length + queue.failed.length;
  const first = queue.ids.find((id) => queue.done.includes(id));
  const current = queue.current ? personById.get(queue.current) : null;

  return (
    <AnimatePresence>
      {total > 0 && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
          className="fixed right-4 bottom-20 z-40 w-[min(320px,calc(100vw-2rem))] rounded-xl bg-sheet p-3.5 shadow-lift md:bottom-5 md:left-[256px] md:right-auto"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium">
                {queue.running ? `Drafting ${Math.min(finished + 1, total)} of ${total}` : `${queue.done.length} of ${total} drafts ready`}
              </p>
              <p className="truncate text-[12px] text-faded">
                {queue.running && current ? `Writing to ${current.name}` : queue.failed.length ? `${queue.failed.length} could not be written` : "Review them one by one."}
              </p>
            </div>
            {!queue.running && (
              <button type="button" onClick={clear} className="rounded p-1 text-faded hover:bg-rule-soft hover:text-ink" aria-label="Dismiss review queue">
                <X size={14} />
              </button>
            )}
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-rule-soft" aria-hidden>
            <div className="h-full origin-left rounded-full bg-rose transition-transform duration-300" style={{ transform: `scaleX(${total ? finished / total : 0})` }} />
          </div>
          {(queue.running || (first && !reviewing)) && (
            <div className="mt-2.5 flex items-center gap-2">
              {first && !reviewing && (
                <Link href={`/app/draft/${first}?review=1`} className={buttonCls("primary", "sm")}>
                  {queue.running ? <Loader2 size={13} className="animate-spin motion-reduce:animate-none" /> : <Check size={13} />} Review drafts
                </Link>
              )}
              {queue.running && (
                <Button size="sm" variant="ghost" onClick={stop}>
                  Stop
                </Button>
              )}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
