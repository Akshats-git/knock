import Link from "next/link";
import { Wordmark } from "@/components/shell";
import { LandingLetter, type LetterParagraph } from "@/components/landing-letter";
import { SAMPLE_PROFILES } from "@/data/sample-profiles";
import { companyById, contacts, facts, host, people, personById } from "@/lib/data";
import { commonGround } from "@/lib/score";
import { buildPack, checkBody, splitSentences, templateDraft } from "@/lib/draft";

function sampleLetter() {
  const user = SAMPLE_PROFILES.riya;
  const person = personById.get("pranay-prateek")!;
  const company = companyById.get(person.companyId)!;
  const hook = commonGround(user, person, company, facts).signals[0] ?? null;
  const pack = buildPack(user, person, company, facts);
  const { subject, body } = templateDraft({ user, person, company, hook, ask: "internship", pack, kind: "first" });
  const checked = checkBody(body, pack, [], [user.name, person.name, "Pranay", "Riya"]);
  const markers = new Map<string, number>();
  for (const s of checked) for (const id of s.factIds) if (!markers.has(id)) markers.set(id, markers.size + 1);
  const marksFor = (t: string) => {
    const c = checked.find((x) => x.text === t);
    return c ? [...new Set(c.factIds.map((id) => markers.get(id)!))].sort((a, b) => a - b) : [];
  };
  const paragraphs: LetterParagraph = body.split(/\n\n+/).map((para) => para.split("\n").map((line) => splitSentences(line).map((t) => ({ text: t, marks: marksFor(t) }))));
  const notes = [...markers.entries()].map(([id, n]) => {
    const p = pack.find((x) => x.id === id)!;
    return { n, label: p.label, source: p.sourceUrl ? host(p.sourceUrl) : "from your CV" };
  });
  return { subject, paragraphs, notes, to: person.name, company: company.name };
}

export default function Landing() {
  const letter = sampleLetter();
  const confirmed = contacts.filter((c) => c.status === "source-confirmed" || c.status === "smtp-verified").length;
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <Wordmark />
        <nav className="flex items-center gap-5 text-[14px] text-faded">
          <Link href="/app/data" className="hover:text-ink">Data</Link>
          <Link href="/app/background" className="hover:text-ink">Open the app</Link>
        </nav>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-5 pt-6 pb-16 md:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14 lg:pt-12">
        <section>
          <h1 className="text-[34px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[44px] lg:text-[52px]">Write to founders who might write back.</h1>
          <p className="mt-5 max-w-[34rem] text-[16px] leading-relaxed text-faded">
            Knock ranks founders of Indian startups by what you share with them: a college, an old employer, a hackathon, a hometown. Then it drafts a short email where every claim links to
            where it came from.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/app/background?sample=riya"
              className="inline-flex h-11 items-center rounded-md bg-ink px-5 text-[15px] font-medium text-sheet transition-colors duration-150 hover:bg-ink/90"
            >
              Try with a sample student
            </Link>
            <Link href="/app/background" className="inline-flex h-11 items-center rounded-md px-4 text-[15px] font-medium shadow-[0_0_0_1px_var(--rule)] hover:shadow-[0_0_0_1px_var(--ink-faded)]">
              Use my CV
            </Link>
          </div>
          <p className="mt-4 text-[13px] text-faded">No sign-up. Test emails go only to an address you confirm.</p>
        </section>

        <LandingLetter {...letter} />
      </main>

      <section className="border-t border-rule bg-sheet/60">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3 md:px-8">
          {[
            ["Add your background", "Upload your CV or answer four questions. You confirm every fact before Knock uses it."],
            ["See who shares ground with you", `${people.length} founders, each ranked by common ground and company fit, with the reason in one line.`],
            ["Review, then send", "Each sentence is tied to a sourced fact. Uncited lines are underlined in red. Send a test to yourself first."],
          ].map(([t, d], i) => (
            <div key={t}>
              <div className="tabular text-[13px] text-faded">Step {i + 1}</div>
              <h2 className="mt-1 text-[17px] font-semibold">{t}</h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-faded">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-[13px] text-faded md:px-8">
        <span>
          {facts.length} sourced facts. {confirmed} of {contacts.length} founder emails source-confirmed; the rest are labelled honestly.
        </span>
        <Link href="/app/data" className="underline decoration-rule underline-offset-2 hover:text-ink">See the data and method</Link>
      </footer>
    </div>
  );
}
