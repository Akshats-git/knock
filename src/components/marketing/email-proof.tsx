import Link from "next/link";
import type { LandingStats } from "@/lib/landing";

/** The honest version of the hardest part: how far the email search got, stage by stage. */
export function EmailProof({ stats: s }: { stats: LandingStats }) {
  const stages = [
    { value: `${s.domains} of ${s.domains}`, what: "company domains with mail servers found", detail: `${s.google} on Google Workspace, ${s.microsoft} on Microsoft 365` },
    { value: `${s.published} of ${s.domains}`, what: "domains that publish an address on their own pages", detail: "Read with robots.txt respected, nothing scraped against a site's terms" },
    { value: `${s.confirmed} of ${s.founders}`, what: "founder addresses confirmed from a source", detail: "The format is published by the company itself" },
    { value: `${s.guesses}`, what: "addresses left as labelled pattern guesses", detail: "Mailbox checks need port 25, which our connection blocks. The app says so on every one." },
  ];
  return (
    <section id="emails" className="on-night grain relative scroll-mt-16 overflow-hidden bg-night text-night-text">
      <div className="relative mx-auto max-w-[1200px] px-5 py-24 md:px-8 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <h2 className="display text-[38px] sm:text-[52px]">Finding the address is the hard part.</h2>
            <p className="mt-6 max-w-[28rem] text-[16px] leading-[1.65] text-night-faded">
              Here is exactly how far the search got on all {s.founders} founders, in about {Math.round(s.secondsPerDomain)} seconds a domain. Every address carries its confidence into the app, and nothing is ever sent to a founder.
            </p>
            <Link href="/method" className="mt-8 inline-block text-[14.5px] font-medium text-night-text underline decoration-night-rule underline-offset-4 transition-colors hover:decoration-night-text">
              Read the full method and costs
            </Link>
          </div>
          <ol className="relative">
            {stages.map((st, i) => (
              <li key={st.what} className="relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4 pb-9 last:pb-0">
                {i < stages.length - 1 && <span aria-hidden className="absolute top-9 bottom-0 left-[1.05rem] w-px bg-night-rule" />}
                <span className="tabular flex size-9 items-center justify-center rounded-full text-[13px] font-medium shadow-[inset_0_0_0_1px_var(--night-rule)]">{i + 1}</span>
                <div className="pt-1">
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <span className="display tabular text-[34px] leading-none">{st.value}</span>
                    <span className="text-[15px]">{st.what}</span>
                  </div>
                  <p className="mt-2 text-[13.5px] text-night-faded">{st.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
