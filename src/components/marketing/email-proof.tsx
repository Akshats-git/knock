"use client";

import Link from "next/link";
import CountUp from "@/components/reactbits/CountUp";
import Threads from "@/components/reactbits/Threads";
import type { LandingStats } from "@/lib/landing";

/** The honest version of the hardest part: how far the email search got, stage by stage. */
export function EmailProof({ stats: s }: { stats: LandingStats }) {
  const stages = [
    { n: s.domains, of: s.domains, what: "company domains with mail servers found", detail: `${s.google} on Google Workspace, ${s.microsoft} on Microsoft 365` },
    { n: s.published, of: s.domains, what: "domains that publish an address on their own pages", detail: "Read with robots.txt respected, nothing scraped against a site's terms" },
    { n: s.confirmed, of: s.founders, what: "founder addresses confirmed from a source", detail: "The format is published by the company itself" },
    { n: s.guesses, of: null, what: "addresses left as labelled pattern guesses", detail: "Mailbox checks need port 25, which our connection blocks. The app says so on every one." },
  ];
  return (
    <section id="emails" className="on-night relative scroll-mt-16 overflow-hidden bg-night text-white">
      <div className="absolute inset-0 opacity-50">
        <Threads color="#ffffff" amplitude={1.2} distance={0.2} lineCount={24} enableMouseInteraction={false} />
      </div>
      <div className="relative mx-auto max-w-[1200px] px-5 py-24 md:px-8 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h2 className="display text-[38px] sm:text-[52px]">Finding the address is the hard part.</h2>
            <p className="mt-6 max-w-[28rem] text-[16px] leading-[1.65] text-white/85">
              Here is exactly how far the search got on all {s.founders} founders, in about {Math.round(s.secondsPerDomain)} seconds a domain. Every address carries its confidence into the app, and nothing is ever sent to a founder.
            </p>
            <Link href="/method" className="mt-8 inline-flex h-11 items-center rounded-full bg-white px-5 text-[14.5px] font-medium text-cobalt-deep transition-transform duration-150 hover:scale-[1.03]">
              Read the full method and costs
            </Link>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2">
            {stages.map((st) => (
              <li key={st.what} className="rounded-2xl bg-white/10 p-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] backdrop-blur-md">
                <div className="display tabular text-[44px] leading-none">
                  <CountUp to={st.n} duration={1.4} />
                  {st.of !== null && <span className="text-white/60"> of {st.of}</span>}
                </div>
                <div className="mt-3 text-[15px] font-medium">{st.what}</div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/70">{st.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
