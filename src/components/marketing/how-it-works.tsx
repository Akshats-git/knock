import type { sampleRanking } from "@/lib/landing";
import { DraftMock, RankMock, ReadMock, TrackMock } from "./mocks";

/** The four steps really are a sequence, so they carry numbers. */
export function HowItWorks({ ranking }: { ranking: ReturnType<typeof sampleRanking> }) {
  const steps = [
    { title: "Add your background", body: "Upload your CV and answer four short questions. Knock shows you every fact it read, and nothing is used until you confirm it.", mock: <ReadMock /> },
    { title: "See who you share ground with", body: "Founders are ranked by what you have in common first, then by how well their company fits what you want to work on. Each row says why it is there.", mock: <RankMock rows={ranking} /> },
    { title: "Review a draft where every line is sourced", body: "The draft cites a sourced fact for each claim. A sentence with no source gets a red underline, and a short checklist coaches the rest.", mock: <DraftMock /> },
    { title: "Send it, then keep track", body: "Send a test to your own inbox first. Then follow each founder from drafted to replied, with follow-ups due on day four and day nine.", mock: <TrackMock /> },
  ];
  return (
    <section id="how" className="scroll-mt-16 bg-paper">
      <div className="mx-auto max-w-[1200px] px-5 py-24 md:px-8 lg:py-32">
        <h2 className="display max-w-[16ch] text-[38px] sm:text-[52px]">From your CV to a letter worth answering.</h2>
        <ol className="mt-16 divide-y divide-rule lg:mt-20">
          {steps.map((s, i) => (
            <li key={s.title} className="grid gap-8 py-12 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-16">
              <div className="flex gap-5 lg:pt-4">
                <span className="display tabular text-[44px] leading-none text-faded/45 sm:text-[56px]" aria-hidden>{i + 1}</span>
                <div>
                  <h3 className="text-[21px] font-semibold tracking-[-0.01em]">{s.title}</h3>
                  <p className="mt-3 max-w-[26rem] text-[15.5px] leading-[1.65] text-faded">{s.body}</p>
                </div>
              </div>
              <div>{s.mock}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
