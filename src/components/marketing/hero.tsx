import Link from "next/link";
import { DemoButton } from "@/components/auth/demo-button";
import { buttonCls } from "@/components/ui";
import type { LandingStats, SampleLetter } from "@/lib/landing";
import { HeroLetter } from "./hero-letter";

export function Hero({ letter, stats }: { letter: SampleLetter; stats: LandingStats }) {
  return (
    <section className="on-night grain relative overflow-hidden bg-night text-night-text">
      {/* Soft lamplight behind the letter, so it reads as paper on a desk rather than a card on a void. */}
      <div aria-hidden className="pointer-events-none absolute top-[-10%] right-[-15%] h-[900px] w-[900px] rounded-full bg-[radial-gradient(closest-side,rgba(231,238,246,0.10),transparent)]" />
      <div className="relative mx-auto grid max-w-[1200px] gap-14 px-5 pt-32 pb-20 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16 lg:pt-40 lg:pb-28">
        <div>
          <h1 className="display text-[46px] sm:text-[64px] lg:text-[80px]">
            Write to founders who might write back.
          </h1>
          <p className="mt-7 max-w-[30rem] text-[17px] leading-[1.6] text-night-faded">
            Knock ranks founders of Indian startups by what you actually share with them, from a college to an old employer to a hackathon, then drafts a short email where every claim links to its source.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
                            <Link href="/sign-up" className={buttonCls("light", "lg")}>Create your account</Link>
                <DemoButton size="lg" variant="ghost" className="text-night-text shadow-[inset_0_0_0_1px_var(--night-rule)] hover:bg-night-2 hover:text-night-text">
                  Try the demo
                </DemoButton>
          </div>
          <p className="mt-10 max-w-[30rem] border-t border-night-rule pt-5 text-[13.5px] leading-relaxed text-night-faded">
            {stats.founders} founders at {stats.companies} startups chosen by hand, and {stats.facts} facts, each quoted from one of {stats.sources} public pages. Drafts are written by an open model on your own machine.
          </p>
        </div>
        <HeroLetter {...letter} />
      </div>
    </section>
  );
}
