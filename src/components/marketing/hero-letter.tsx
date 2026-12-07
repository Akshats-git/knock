"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Postmark } from "@/components/brand/postmark";
import type { SampleLetter } from "@/lib/landing";

const STEP = 0.32;
const START = 0.5;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The landing's one orchestrated moment: the letter writes itself sentence by sentence,
 * each claim picks up a red citation mark, its source lands in the margin, and a postmark seals it.
 */
export function HeroLetter({ subject, paragraphs, notes, to, company }: SampleLetter) {
  const reduce = useReducedMotion();
  const flat = paragraphs.flat(2);
  const at = (i: number) => (reduce ? 0 : START + i * STEP);
  const done = at(flat.length) + 0.4;
  const firstWith = (n: number) => flat.findIndex((s) => s.marks.includes(n));
  const indexOf = (pi: number, li: number, si: number) => paragraphs.slice(0, pi).flat(2).length + paragraphs[pi].slice(0, li).flat().length + si;

  return (
    <div className="relative">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24, rotate: -0.6 }}
        animate={{ opacity: 1, y: 0, rotate: -0.6 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative rounded-[4px] bg-white text-ink shadow-[0_50px_100px_-30px_rgba(90,15,50,0.5)]"
      >
        <div className="flex items-end justify-between gap-4 border-b border-ink/8 px-6 pt-5 pb-4 sm:px-9">
          <div className="min-w-0 text-[13px] leading-6">
            <div className="flex gap-3"><span className="w-14 shrink-0 text-faded">To</span><span className="truncate font-medium">{to}, {company}</span></div>
            <div className="flex gap-3"><span className="w-14 shrink-0 text-faded">Subject</span><span className="truncate font-medium">{subject}</span></div>
          </div>
        </div>
        <div className="ruled px-6 py-5 font-serif text-[15.5px] sm:px-9 sm:py-6 sm:text-[17px]" aria-label="Sample email">
          {paragraphs.map((para, pi) => (
            <p key={pi} className={pi > 0 ? "mt-[1.8rem]" : ""}>
              {para.map((line, li) => (
                <span key={li} className="block">
                  {line.map((s, si) => {
                    const i = indexOf(pi, li, si);
                    return (
                      <motion.span
                        key={i}
                        initial={reduce ? false : { opacity: 0, filter: "blur(4px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        transition={{ delay: at(i), duration: 0.5, ease: EASE }}
                      >
                        {s.text}
                        {s.marks.length > 0 && (
                          <motion.sup
                            className="ml-0.5 inline-block font-sans text-[10.5px] font-semibold text-postmark"
                            initial={reduce ? false : { opacity: 0, y: 4, scale: 0.6 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ delay: at(i) + 0.3, duration: 0.3, ease: EASE }}
                          >
                            {s.marks.join(",")}
                          </motion.sup>
                        )}{" "}
                      </motion.span>
                    );
                  })}
                </span>
              ))}
            </p>
          ))}
        </div>
        <PostmarkLater delay={done} />
      </motion.div>

      <ol className="mt-6 grid gap-x-8 gap-y-2 text-[13px] sm:grid-cols-2" aria-label="Sources for the sample email">
        {notes.map((n) => (
          <motion.li
            key={n.n}
            className="flex gap-2.5"
            initial={reduce ? false : { opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: at(firstWith(n.n)) + 0.45, duration: 0.35, ease: EASE }}
          >
            <span className="tabular w-3 shrink-0 font-semibold text-[#ffd2b8]">{n.n}</span>
            <span className="min-w-0 leading-snug">
              <span className="text-white">{n.label}</span>
              <span className="block text-white/70">{n.source}</span>
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/** Mounts the postmark once the letter has finished writing, so its stamp spring plays in view. */
function PostmarkLater({ delay }: { delay: number }) {
  const [date, setDate] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setDate(new Date().toISOString()), delay * 1000);
    return () => clearTimeout(t);
  }, [delay]);
  if (!date) return null;
  return <Postmark label="Sourced" date={date} replay="hero" size={92} className="pointer-events-none absolute -top-14 -right-1 z-10 text-postmark sm:-top-9 sm:-right-9" />;
}
