"use client";

import FadeContent from "@/components/reactbits/FadeContent";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import type { sampleRanking } from "@/lib/landing";
import { DraftMock, RankMock, ReadMock, TrackMock } from "./mocks";

/** The four steps really are a sequence, so they carry numbers. */
export function HowItWorks({ ranking }: { ranking: ReturnType<typeof sampleRanking> }) {
  const steps = [
    { title: "Add your background", body: "Upload your CV and answer four short questions. Nothing is used until you confirm it.", mock: <ReadMock /> },
    { title: "See who you share ground with", body: "Founders are ranked by what you have in common, then by how well their company fits you.", mock: <RankMock rows={ranking} /> },
    { title: "Review a draft where every line is sourced", body: "Every claim cites a sourced fact. A sentence with no source gets underlined.", mock: <DraftMock /> },
    { title: "Send it, then keep track", body: "Send a test to yourself, then follow each founder from drafted to replied.", mock: <TrackMock /> },
  ];
  return (
    <section id="how" className="scroll-mt-16 bg-sheet">
      <div className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 lg:py-32">
        <h2 className="display max-w-[16ch] text-[38px] sm:text-[52px]">From your CV to a letter worth answering.</h2>
        <ol className="mt-16 space-y-6 lg:mt-20">
          {steps.map((s, i) => (
            <li key={s.title}>
              <FadeContent blur duration={900} threshold={0.15}>
                <div className={`grid gap-8 rounded-[28px] p-6 sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:p-12 bg-paper`}>
                  <div className="flex gap-5 lg:pt-2">
                    <span className="display tabular flex size-12 shrink-0 items-center justify-center rounded-full bg-sheet text-[24px] shadow-panel" aria-hidden>{i + 1}</span>
                    <div>
                      <h3 className="text-[22px] font-semibold tracking-[-0.01em]">{s.title}</h3>
                      <p className="mt-3 max-w-[26rem] text-[15.5px] leading-[1.65] text-ink/70">{s.body}</p>
                    </div>
                  </div>
                  <SpotlightCard theme="light" spotlightColor="rgba(212, 42, 102, 0.16)" className="rounded-2xl">
                    {s.mock}
                  </SpotlightCard>
                </div>
              </FadeContent>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
