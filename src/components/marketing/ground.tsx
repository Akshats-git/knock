"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Postmark } from "@/components/brand/postmark";
import type { SampleLetter } from "@/lib/landing";
import { HeroLetter } from "./hero-letter";
import { PillCta } from "./pill-cta";
import { Sticker } from "./sticker";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Dark band: the pitch on the left, a real sourced draft writing itself on the right once it scrolls into view. */
export function Ground({ letter }: { letter: SampleLetter }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const reduce = useReducedMotion();
  return (
    <section className="on-night relative overflow-hidden bg-night text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {[["-10%", "-20%", 38], ["30%", "40%", 30], ["72%", "-10%", 34], ["60%", "70%", 40]].map(([l, t, s], i) => (
          <span key={i} className="absolute rounded-full bg-white/[0.035]" style={{ left: l as string, top: t as string, width: `${s}vw`, height: `${s}vw` }} />
        ))}
      </div>
      <div className="relative mx-auto grid max-w-[1320px] gap-16 px-5 py-24 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:py-32">
        <div className="relative">
          <motion.h2
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="wide text-[36px] text-[#ffc6da] sm:text-[52px] lg:text-[58px]"
          >
            Write only what you can back up
          </motion.h2>
          <p className="mt-6 max-w-[27rem] text-[15.5px] leading-[1.65] text-white/80">
            Each sentence in your draft points at a fact from your CV or a public page about the founder. A sentence without a source gets flagged before you send it.
          </p>
          <div className="mt-9">
            <PillCta href="/sign-up" label="Start writing" dark />
          </div>
          <div aria-hidden className="mt-14 hidden items-center gap-5 lg:flex">
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.6, rotate: 20 }}
              animate={seen ? { opacity: 1, scale: 1, rotate: 0 } : undefined}
              transition={{ delay: 0.5, type: "spring", stiffness: 160, damping: 13 }}
              className="shrink-0"
            >
              <Sticker caption="Checked by hand" tilt={-9} tileClass="bg-[#ffe7d6]" className="!border-white !shadow-[4px_5px_0_#ffc6da]">
                {seen && <Postmark label="Sourced" date="2026-12-06T00:00:00Z" replay="ground" size={88} className="text-postmark" />}
              </Sticker>
            </motion.div>
            <div className="flex items-end gap-1">
              <span className="hand -rotate-6 text-[26px] leading-none text-white/90">a real draft,<br />real sources</span>
              <svg width="64" height="40" viewBox="0 0 64 40" fill="none" className="mb-6 text-white/80">
                <path d="M2 34C20 36 42 26 58 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M46 8h12v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>

        <div ref={ref} className="relative min-h-[520px] lg:pl-6">
          {seen && <HeroLetter {...letter} />}
        </div>
      </div>
    </section>
  );
}
