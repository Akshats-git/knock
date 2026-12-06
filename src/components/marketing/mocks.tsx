import { Check } from "lucide-react";
import { clsx } from "clsx";

/* Static product views for the landing, drawn from the real sample data. They are pictures, not controls. */

const frame = "rounded-2xl bg-sheet shadow-lift overflow-hidden";

export function ReadMock() {
  const groups: [string, string[]][] = [
    ["Education", ["IIT Madras"]],
    ["Experience", ["BrowserStack"]],
    ["Skills", ["Python", "TypeScript", "Go", "LLMs"]],
  ];
  const answers: [string, string][] = [
    ["Home", "Kochi"],
    ["Communities", "Shaastra hackathon, open source"],
    ["Wants to work on", "Voice AI, devtools, observability"],
  ];
  return (
    <div className={frame} aria-hidden>
      <div className="flex items-center justify-between border-b border-rule-soft px-5 py-3.5">
        <span className="text-[14px] font-semibold">What we read</span>
        <span className="text-[12px] text-faded">Riya_Menon_CV.pdf</span>
      </div>
      <div className="grid gap-6 p-5 sm:grid-cols-2">
        <div className="space-y-3.5">
          <div className="text-[12px] text-faded">From your CV</div>
          {groups.map(([k, vs]) => (
            <div key={k}>
              <div className="text-[12px] text-faded">{k}</div>
              <div className="mt-1 flex flex-wrap gap-1">{vs.map((v) => <span key={v} className="rounded-full bg-rule-soft px-2.5 py-0.5 text-[12.5px] font-medium">{v}</span>)}</div>
            </div>
          ))}
        </div>
        <div className="space-y-3.5">
          <div className="text-[12px] text-faded">From your answers</div>
          {answers.map(([k, v]) => (
            <div key={k}>
              <div className="text-[12px] text-faded">{k}</div>
              <div className="mt-0.5 text-[13.5px]">{v}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-rule-soft bg-paper/60 px-5 py-3">
        <span className="text-[12.5px] text-faded">Nothing is used until you confirm it.</span>
        <span className="rounded-full bg-cobalt px-3.5 py-1.5 text-[12.5px] font-medium text-white">Confirm and rank</span>
      </div>
    </div>
  );
}

export function RankMock({ rows }: { rows: { id: string; name: string; role: string; company: string; connection: string | null; fit: number }[] }) {
  return (
    <div className={frame} aria-hidden>
      <div className="flex items-baseline justify-between border-b border-rule-soft px-5 py-3.5">
        <span className="text-[14px] font-semibold">Ranked for Riya</span>
        <span className="text-[12px] text-faded">Common ground first, then company fit</span>
      </div>
      <ul className="divide-y divide-rule-soft">
        {rows.map((r, i) => (
          <li key={r.id} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 sm:grid-cols-[1.25rem_minmax(0,1fr)_minmax(0,0.8fr)_auto]">
            <span className="tabular text-[12.5px] text-faded">{i + 1}</span>
            <span className="min-w-0">
              <span className="block truncate text-[13.5px] font-medium">{r.name}</span>
              <span className="block truncate text-[12px] text-faded">{r.role}, {r.company}</span>
            </span>
            <span className="hidden sm:block">
              {r.connection ? <span className="rounded-full bg-cobalt-soft px-2.5 py-0.5 text-[12px] font-medium text-cobalt-deep">{r.connection}</span> : <span className="text-[12px] text-faded">Fit only</span>}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-12 overflow-hidden rounded-full bg-rule-soft"><span className="block h-full rounded-full bg-cobalt" style={{ width: `${r.fit}%` }} /></span>
              <span className="tabular w-6 text-right text-[12px] text-faded">{r.fit}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DraftMock() {
  return (
    <div className={clsx(frame, "grid sm:grid-cols-[minmax(0,1fr)_200px]")} aria-hidden>
      <div className="bg-inland p-5 sm:p-6">
        <div className="text-[12px] text-faded">Subject</div>
        <div className="text-[13.5px] font-medium">IIT Madras student, keen on SigNoz</div>
        <div className="ruled mt-3 font-serif text-[15px] text-ink">
          <p>
            Hi Pranay, I am a final-year student at IIT Madras, where you studied too.<sup className="ml-0.5 font-sans text-[10px] font-semibold text-postmark">1,2</sup>{" "}
            I built tracelite, a tiny OpenTelemetry exporter for Python scripts.<sup className="ml-0.5 font-sans text-[10px] font-semibold text-postmark">3</sup>{" "}
            <span className="uncited">SigNoz is clearly the future of observability.</span>
          </p>
        </div>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sheet px-2.5 py-1 text-[11.5px] text-postmark shadow-panel">
          No source. Tie this to a fact or cut it.
        </div>
      </div>
      <div className="border-t border-rule-soft p-5 sm:border-t-0 sm:border-l">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] font-semibold">Coach</span>
          <span className="tabular font-serif text-[30px] leading-none">86</span>
        </div>
        <ul className="mt-3 space-y-2 text-[12.5px]">
          {[["Under 120 words", true], ["Leads with shared ground", true], ["One clear ask", true], ["Every claim sourced", false]].map(([l, ok]) => (
            <li key={String(l)} className="flex items-start gap-2">
              <Check size={13} className={clsx("mt-0.5 shrink-0", ok ? "text-verified" : "text-rule")} />
              <span className={ok ? "text-faded" : "text-ink"}>{l}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function TrackMock() {
  const cols: { title: string; cards: { n: string; c: string; tag?: [string, "amber" | "green"] }[] }[] = [
    { title: "Drafted", cards: [{ n: "Akash Anand", c: "Clueso" }, { n: "Karan Vaidya", c: "Composio" }] },
    { title: "Sent", cards: [{ n: "Prateek Sachan", c: "Bolna", tag: ["Day 4 follow-up due", "amber"] }] },
    { title: "Replied", cards: [{ n: "Pranay Prateek", c: "SigNoz", tag: ["Call on Friday", "green"] }] },
  ];
  return (
    <div className={clsx(frame, "grid grid-cols-3 gap-2 bg-paper p-3")} aria-hidden>
      {cols.map((col) => (
        <div key={col.title} className="min-w-0">
          <div className="flex items-baseline justify-between px-1.5 pt-1 pb-2 text-[12.5px] font-semibold">
            {col.title} <span className="tabular font-normal text-faded">{col.cards.length}</span>
          </div>
          <div className="space-y-2">
            {col.cards.map((k) => (
              <div key={k.n} className="rounded-lg bg-sheet p-2.5 shadow-panel">
                <div className="truncate text-[12.5px] font-medium">{k.n}</div>
                <div className="truncate text-[11.5px] text-faded">{k.c}</div>
                {k.tag && <div className={clsx("mt-1.5 truncate rounded-full px-2 py-0.5 text-[10.5px] font-medium", k.tag[1] === "amber" ? "bg-amber/12 text-amber" : "bg-verified/10 text-verified")}>{k.tag[0]}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
