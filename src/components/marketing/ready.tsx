"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { PillCta } from "./pill-cta";

const EASE = [0.22, 1, 0.36, 1] as const;

/** The closing ask, with a margin note pointing at the button. */
export function Ready() {
  const reduce = useReducedMotion();
  return (
    <section className="relative bg-paper px-5 pt-10 pb-28 text-center lg:pb-36">
      <span className="inline-block rounded-full border border-ink/15 bg-white px-3 py-1 text-[10.5px] font-semibold tracking-[0.12em] text-ink uppercase">Ready to knock?</span>
      <motion.h2
        initial={reduce ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="wide mx-auto mt-6 max-w-[14ch] text-[38px] text-ink sm:text-[56px] lg:text-[64px]"
      >
        Make your next cold email count
      </motion.h2>
      <div className="relative mx-auto mt-10 inline-block">
        <PillCta href="/sign-up" label="Get started" />
        <div aria-hidden className="absolute top-1/2 left-[calc(100%+14px)] hidden -translate-y-1/2 items-center gap-1 md:flex">
          <svg width="54" height="34" viewBox="0 0 54 34" fill="none" className="text-ink">
            <path d="M52 22C38 30 20 28 6 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M5 25L5 13 16 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="hand rotate-[-6deg] text-left text-[24px] leading-[1] whitespace-nowrap text-ink">takes about<br />two minutes</span>
        </div>
      </div>
    </section>
  );
}
