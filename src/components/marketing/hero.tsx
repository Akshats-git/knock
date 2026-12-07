"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { clsx } from "clsx";
import { GraduationCap, MailCheck, MessageCircle, PenLine } from "lucide-react";
import { PillCta } from "./pill-cta";
import { Sticker } from "./sticker";

const EASE = [0.22, 1, 0.36, 1] as const;

type Spot = { caption: string; tilt: number; pos: string; depth: number; tile: string; art: React.ReactNode; mobile?: boolean };

const SPOTS: Spot[] = [
  { caption: "Same college", tilt: -10, pos: "top-[86px] left-[4%] md:top-[11%] lg:top-[14%] lg:left-[9%]", depth: 0.5, tile: "bg-gradient-to-br from-rose to-postmark", art: <CapArt />, mobile: true },
  { caption: "Ranked for you", tilt: 12, pos: "top-[92px] right-[4%] md:top-[10%] lg:top-[13%] lg:right-[10%]", depth: 0.8, tile: "bg-[#ffd9e6]", art: <RankArt />, mobile: true },
  { caption: "Every claim sourced", tilt: -7, pos: "top-[47%] left-[2%] lg:left-[5%]", depth: 1.1, tile: "bg-[#ffe7d6]", art: <SourcedArt /> },
  { caption: "Drafted in seconds", tilt: 8, pos: "top-[50%] right-[2%] lg:right-[5%]", depth: 0.6, tile: "bg-marigold", art: <PenArt /> },
  { caption: "Verified email", tilt: 14, pos: "bottom-[6%] left-[8%] lg:bottom-[8%] lg:left-[19%]", depth: 1.3, tile: "bg-[#c9f1dd]", art: <MailArt />, mobile: true },
  { caption: "They replied", tilt: -12, pos: "bottom-[5%] right-[8%] lg:bottom-[9%] lg:right-[20%]", depth: 0.9, tile: "bg-night", art: <ReplyArt />, mobile: true },
];

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  return (
    <section ref={ref} className="relative flex min-h-[880px] items-center justify-center overflow-hidden bg-paper px-5 pt-48 pb-48 md:min-h-[760px] md:pt-28 md:pb-24 lg:min-h-[max(100svh,820px)]">
      {/* Soft overlapping discs behind everything, as in a riso print. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {[["-8%", "8%", 46], ["58%", "-12%", 52], ["22%", "52%", 60], ["-14%", "62%", 40], ["70%", "58%", 44]].map(([l, t, s], i) => (
          <span key={i} className="absolute rounded-full bg-[#f3e7ea]/70" style={{ left: l as string, top: t as string, width: `${s}vw`, height: `${s}vw` }} />
        ))}
      </div>

      {SPOTS.map((s, i) => (
        <Floating key={s.caption} spot={s} i={i} progress={scrollYProgress} reduce={!!reduce} />
      ))}

      <div className="relative z-10 mx-auto max-w-[760px] text-center">
        <motion.span
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="inline-block rounded-full border border-ink/15 bg-white px-3 py-1 text-[10.5px] font-semibold tracking-[0.12em] text-ink uppercase"
        >
          Common ground in. Cold email out.
        </motion.span>
        <h1 className="wide mt-6 text-[44px] text-ink sm:text-[68px] lg:text-[88px]">
          {["Cold emails", "founders answer"].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="block"
                initial={reduce ? false : { y: "105%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.15 + i * 0.12, duration: 0.9, ease: EASE }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.7, ease: EASE }}
          className="mx-auto mt-6 max-w-[30rem] text-[15.5px] leading-[1.6] text-ink/70"
        >
          Knock ranks founders of Indian startups by what you share with them, then drafts a short email where every claim carries its source.
        </motion.p>
        <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease: EASE }} className="mt-9">
          <PillCta href="/sign-up" label="Create your account" />
        </motion.div>
      </div>
    </section>
  );
}

function Floating({ spot, i, progress, reduce }: { spot: Spot; i: number; progress: MotionValue<number>; reduce: boolean }) {
  const y = useTransform(progress, [0, 1], [0, reduce ? 0 : -260 * spot.depth]);
  return (
    <motion.div style={{ y }} className={clsx("absolute z-0", spot.pos, !spot.mobile && "hidden md:block")}>
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.5, rotate: spot.tilt * -1.5 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ delay: 0.35 + i * 0.08, type: "spring", stiffness: 160, damping: 14 }}
        whileHover={{ scale: 1.06, rotate: spot.tilt * -0.4 }}
      >
        <div className="bob" style={{ animationDelay: `${-i * 1.1}s` }}>
          <Sticker caption={spot.caption} tilt={spot.tilt} tileClass={spot.tile} className="max-sm:w-[96px] max-sm:[&_figcaption]:text-[10px]">
            {spot.art}
          </Sticker>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* Sticker art: small drawings in the brand colours, no photos or third-party characters. */

function CapArt() {
  return (
    <>
      <span className="absolute -right-6 -bottom-6 size-24 rounded-full bg-white/15" />
      <GraduationCap size={54} strokeWidth={1.6} className="text-white" />
      <span className="absolute bottom-2 left-2 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold text-rose-deep">IIT M</span>
    </>
  );
}

function RankArt() {
  return (
    <div className="w-[72%] space-y-1.5">
      {[92, 74, 58].map((w, i) => (
        <div key={w} className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-rose-deep">{i + 1}</span>
          <span className="h-3 rounded-full bg-rose" style={{ width: `${w}%`, opacity: 1 - i * 0.25 }} />
        </div>
      ))}
    </div>
  );
}

function SourcedArt() {
  return (
    <div className="w-[74%] space-y-2">
      {[100, 82, 92, 60].map((w, i) => (
        <div key={i} className="flex items-start gap-0.5">
          <span className="h-1.5 rounded-full bg-ink/70" style={{ width: `${w}%` }} />
          {i % 2 === 0 && <sup className="text-[9px] font-bold text-postmark">{i / 2 + 1}</sup>}
        </div>
      ))}
    </div>
  );
}

function PenArt() {
  return (
    <>
      <span className="absolute inset-x-4 top-1/2 h-px bg-ink/20" />
      <PenLine size={50} strokeWidth={1.6} className="relative text-ink" />
    </>
  );
}

function MailArt() {
  return <MailCheck size={54} strokeWidth={1.6} className="text-verified" />;
}

function ReplyArt() {
  return (
    <div className="relative">
      <MessageCircle size={56} strokeWidth={1.6} className="text-[#ffc6da]" />
      <span className="absolute -top-2 -right-4 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold text-night">Re:</span>
    </div>
  );
}
