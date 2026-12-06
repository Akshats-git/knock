"use client";

import Link from "next/link";
import Grainient from "@/components/reactbits/Grainient";
import Magnet from "@/components/reactbits/Magnet";
import RotatingText from "@/components/reactbits/RotatingText";
import ShinyText from "@/components/reactbits/ShinyText";
import SplitText from "@/components/reactbits/SplitText";
import StarBorder from "@/components/reactbits/StarBorder";
import { DemoButton } from "@/components/auth/demo-button";
import { ClientOnly } from "@/components/ui";
import type { LandingStats, SampleLetter } from "@/lib/landing";
import { HeroLetter } from "./hero-letter";

const SHARED = ["went to your college.", "worked where you did.", "grew up in your city.", "ran your hackathon.", "might write back."];

export function Hero({ letter, stats }: { letter: SampleLetter; stats: LandingStats }) {
  return (
    <section className="on-night relative overflow-hidden bg-night text-white">
      {/* Moving airmail gradient: cobalt into sky and a warm peach, with grain. Static colour shows until WebGL starts. */}
      <Grainient
        className="absolute inset-0"
        colors={["#1b2fd1", "#3355ff", "#6f92ff", "#b9cbff", "#ffb48f"]}
        angle={35}
        speed={0.5}
        flow={0.7}
        silk={0.5}
        grainAmount={0.07}
        clickSwirl={false}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(20,30,140,0.45),transparent_60%)]" />

      <div className="relative mx-auto grid max-w-[1200px] gap-14 px-5 pt-32 pb-20 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pt-40 lg:pb-28">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-[13px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)] backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-[#7dffc4]" aria-hidden />
            <ShinyText text="Drafts written by an open model on your machine" color="rgba(255,255,255,0.85)" shineColor="#ffffff" speed={3} />
          </span>
          <h1 className="display mt-7 text-[46px] sm:text-[62px] lg:text-[72px]">
            <SplitText text="Write to founders who" tag="span" splitType="words" delay={60} duration={0.8} from={{ opacity: 0, y: 30 }} to={{ opacity: 1, y: 0 }} trigger="load" textAlign="left" className="block" />
            <ClientOnly fallback={<span className="mt-3 inline-flex overflow-hidden rounded-2xl bg-white px-4 pt-1 pb-2.5 text-[0.62em] whitespace-nowrap sm:text-[0.7em] text-cobalt-deep [&_.flex-wrap]:flex-nowrap shadow-[0_18px_40px_-16px_rgba(10,20,120,0.6)]">{SHARED[0]}</span>}>
              <RotatingText
                texts={SHARED}
                mainClassName="mt-3 inline-flex overflow-hidden rounded-2xl bg-white px-4 pt-1 pb-2.5 text-[0.62em] whitespace-nowrap sm:text-[0.7em] text-cobalt-deep [&_.flex-wrap]:flex-nowrap shadow-[0_18px_40px_-16px_rgba(10,20,120,0.6)]"
                splitLevelClassName="overflow-hidden"
                staggerFrom="last"
                staggerDuration={0.02}
                rotationInterval={2600}
              />
            </ClientOnly>
          </h1>
          <p className="mt-7 max-w-[31rem] text-[17px] leading-[1.6] text-white/85">
            Knock ranks founders of Indian startups by what you actually share with them, then drafts a short email where every claim links to its source.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Magnet padding={60} magnetStrength={4}>
              <StarBorder as={Link} href="/sign-up" theme="light" color="#ffb48f" radius={999} backgroundColor="#ffffff" textColor="#2238d9" className="inline-flex h-12 items-center px-6 text-[15px] font-medium">
                Create your account
              </StarBorder>
            </Magnet>
            <DemoButton size="lg" variant="ghost" className="text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.4)] hover:bg-white/12 hover:text-white">
              Try the demo
            </DemoButton>
          </div>
          <p className="mt-10 max-w-[31rem] border-t border-white/25 pt-5 text-[13.5px] leading-relaxed text-white/75">
            {stats.founders} founders at {stats.companies} startups chosen by hand, and {stats.facts} facts, each quoted from one of {stats.sources} public pages.
          </p>
        </div>
        <HeroLetter {...letter} />
      </div>
    </section>
  );
}
