"use client";

import { motion, useReducedMotion } from "motion/react";

/** paragraphs -> lines -> sentences */
export type LetterParagraph = { text: string; marks: number[] }[][][];

const STEP = 0.5;
const START = 0.35;

/** The landing's one orchestrated moment: a sourced letter writes itself, its marks and sources following. */
export function LandingLetter({ subject, paragraphs, notes, to, company }: { subject: string; paragraphs: LetterParagraph; notes: { n: number; label: string; source: string }[]; to: string; company: string }) {
  const reduce = useReducedMotion();
  const flat = paragraphs.flat(2);
  const at = (i: number) => (reduce ? 0 : START + i * STEP);
  const firstWith = (n: number) => flat.findIndex((s) => s.marks.includes(n));
  const indexOf = (pi: number, li: number, si: number) => paragraphs.slice(0, pi).flat(2).length + paragraphs[pi].slice(0, li).flat().length + si;

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[3px] bg-sheet shadow-[0_0_0_1px_var(--rule),0_30px_60px_-36px_rgba(28,43,75,0.5)]">
        <div className="airmail-edge h-1.5 opacity-80" aria-hidden />
        <div className="border-b border-rule-soft px-5 py-3 text-[13px] sm:px-8">
          <div className="flex gap-2"><span className="w-14 shrink-0 text-faded">To</span><span className="font-medium">{to}, {company}</span></div>
          <div className="mt-1 flex gap-2"><span className="w-14 shrink-0 text-faded">Subject</span><span className="font-medium">{subject}</span></div>
        </div>
        <div className="ruled px-5 py-5 font-serif text-[15px] sm:px-8 sm:text-letter" aria-label="Sample email">
          {paragraphs.map((para, pi) => (
            <p key={pi} className={pi > 0 ? "mt-7" : ""}>
              {para.map((line, li) => (
                <span key={li} className="block">
                  {line.map((s, si) => {
                    const i = indexOf(pi, li, si);
                    return (
                      <motion.span
                        key={i}
                        initial={reduce ? false : { opacity: 0, filter: "blur(3px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        transition={{ delay: at(i), duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {s.text}
                        {s.marks.length > 0 && (
                          <motion.sup
                            className="ml-0.5 inline-block font-sans text-[10px] font-semibold text-postmark"
                            initial={reduce ? false : { opacity: 0, y: 3 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: at(i) + 0.35, duration: 0.25 }}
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
      </div>

      <ol className="mt-4 grid gap-x-6 gap-y-1.5 text-[12.5px] sm:grid-cols-2" aria-label="Sources for the sample email">
        {notes.map((n) => (
          <motion.li
            key={n.n}
            className="flex gap-2"
            initial={reduce ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: at(firstWith(n.n)) + 0.5, duration: 0.3 }}
          >
            <span className="tabular w-3 shrink-0 font-semibold text-postmark">{n.n}</span>
            <span className="min-w-0">
              <span className="text-ink">{n.label}</span> <span className="text-faded">{n.source}</span>
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
