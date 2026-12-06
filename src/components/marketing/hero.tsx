"use client";

import Grainient from "@/components/reactbits/Grainient";
import Magnet from "@/components/reactbits/Magnet";
import RotatingText from "@/components/reactbits/RotatingText";
import SplitText from "@/components/reactbits/SplitText";
import StarBorder from "@/components/reactbits/StarBorder";
import { useDemo } from "@/components/auth/demo-button";
import { ClientOnly } from "@/components/ui";
import type { SampleLetter } from "@/lib/landing";
import { HeroLetter } from "./hero-letter";

const SHARED = ["went to your college.", "worked where you did.", "grew up in your city.", "ran your hackathon.", "might write back."];

export function Hero({ letter }: { letter: SampleLetter }) {
  const demo = useDemo();
  return (
    <section className="on-night relative overflow-hidden bg-night text-white">
      {/* Moving rose gradient: berry into pink and a warm peach, with grain. Static colour shows until WebGL starts. */}
      <Grainient
        className="absolute inset-0"
        colors={["#4a0f2b", "#a8194c", "#dc3a76", "#f5a3c0", "#ffc4a3"]}
        angle={35}
        speed={0.5}
        flow={0.7}
        silk={0.5}
        grainAmount={0.07}
        clickSwirl={false}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(58,13,34,0.5),transparent_60%)]" />

      <div className="relative mx-auto grid max-w-[1200px] gap-14 px-5 pt-32 pb-20 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14 lg:pt-40 lg:pb-28">
        <div>
          <h1 className="display text-[46px] sm:text-[62px] lg:text-[72px]">
            <SplitText text="Write to founders who" tag="span" splitType="words" delay={60} duration={0.8} from={{ opacity: 0, y: 30 }} to={{ opacity: 1, y: 0 }} trigger="load" textAlign="left" className="block" />
            <ClientOnly fallback={<span className="mt-3 inline-flex overflow-hidden rounded-2xl bg-white px-4 pt-1 pb-2.5 text-[0.62em] whitespace-nowrap sm:text-[0.7em] text-rose-deep [&_.flex-wrap]:flex-nowrap shadow-[0_18px_40px_-16px_rgba(90,15,50,0.45)]">{SHARED[0]}</span>}>
              <RotatingText
                texts={SHARED}
                mainClassName="mt-3 inline-flex overflow-hidden rounded-2xl bg-white px-4 pt-1 pb-2.5 text-[0.62em] whitespace-nowrap sm:text-[0.7em] text-rose-deep [&_.flex-wrap]:flex-nowrap shadow-[0_18px_40px_-16px_rgba(90,15,50,0.45)]"
                splitLevelClassName="overflow-hidden"
                staggerFrom="last"
                staggerDuration={0.02}
                rotationInterval={2600}
              />
            </ClientOnly>
          </h1>
          <p className="mt-7 max-w-[31rem] text-[17px] leading-[1.6] text-white/85">
            Knock ranks founders of Indian startups by what you actually share with them, then drafts a short email with citations and flags for claims that need review.
          </p>
          <div className="mt-9">
            <Magnet padding={60} magnetStrength={4}>
              <StarBorder as="button" type="button" onClick={demo.open} disabled={demo.busy} theme="light" color="#ffc4a3" radius={999} backgroundColor="#ffffff" textColor="#b01d52" className="inline-flex h-12 items-center px-6 text-[15px] font-medium disabled:opacity-70">
                {demo.busy ? "Opening the demo" : "Try the demo"}
              </StarBorder>
            </Magnet>
          </div>
        </div>
        <HeroLetter {...letter} />
      </div>
    </section>
  );
}
