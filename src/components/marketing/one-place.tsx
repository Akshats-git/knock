"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, GraduationCap, MailCheck, Send } from "lucide-react";
import type { LandingStats, sampleRanking } from "@/lib/landing";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const card = "sticker shrink-0 rounded-[18px] bg-white p-4 text-ink";

/** A strip of tiles and product cards that drifts sideways as you scroll, then the four steps. */
export function OnePlace({ ranking, stats }: { ranking: ReturnType<typeof sampleRanking>; stats: LandingStats }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  // An endless loop of two identical copies. Scrolling the page speeds it up and sets its direction; hovering pauses it.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const loop = gsap.to(track.current, { xPercent: -50, ease: "none", duration: 45, repeat: -1 });
      let dir = 1;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          dir = self.direction;
          const boost = Math.min(Math.abs(self.getVelocity()) / 220, 6);
          gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.2, overwrite: true });
          gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25, ease: "power2.out" });
        },
      });
      const el = track.current!;
      const pause = () => gsap.to(loop, { timeScale: 0, duration: 0.4, overwrite: true });
      const resume = () => gsap.to(loop, { timeScale: dir, duration: 0.6, overwrite: true });
      el.addEventListener("mouseenter", pause);
      el.addEventListener("mouseleave", resume);
      return () => {
        st.kill();
        el.removeEventListener("mouseenter", pause);
        el.removeEventListener("mouseleave", resume);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  const steps = [
    ["Add your background", "Upload your CV or type it in. Nothing is used until you confirm it."],
    ["See who you share ground with", "Founders ranked by what you have in common, then by company fit."],
    ["Review the evidence", "Every sentence shows its source. Unsourced claims get flagged."],
    ["Send, then keep track", "Send a test to yourself, then follow each founder to a reply."],
  ];

  return (
    <section id="how" ref={root} className="scroll-mt-16 overflow-hidden bg-paper py-24 lg:py-32">
      <div className="mx-auto flex max-w-[1320px] gap-6 px-5 md:gap-16 md:px-8">
        <span className="tabular shrink-0 pt-3 text-[12px] whitespace-nowrap font-semibold text-faded">01–04</span>
        <h2 className="wide max-w-[12ch] text-[36px] text-ink sm:text-[52px] lg:text-[60px]">Everything in one place</h2>
      </div>

      <div className="mt-16 overflow-hidden py-6 motion-reduce:overflow-x-auto lg:mt-20">
        <div ref={track} className="flex w-max">
          <Strip ranking={ranking} stats={stats} />
          <Strip ranking={ranking} stats={stats} hidden />
        </div>
      </div>

      <ol className="mx-auto mt-20 grid max-w-[1320px] gap-8 px-5 sm:grid-cols-2 md:px-8 lg:mt-24 lg:grid-cols-4">
        {steps.map(([t, b], i) => (
          <li key={t} className="border-t-2 border-ink pt-4">
            <span className="tabular text-[12px] font-semibold text-faded">0{i + 1}</span>
            <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.01em] text-ink">{t}</h3>
            <p className="mt-2 text-[14.5px] leading-[1.6] text-ink/70">{b}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Tile({ className, children }: { className: string; children?: React.ReactNode }) {
  return <div className={`flex shrink-0 items-center justify-center rounded-[26px] ${className}`}>{children}</div>;
}

function Strip({ ranking, stats, hidden }: { ranking: ReturnType<typeof sampleRanking>; stats: LandingStats; hidden?: boolean }) {
  return (
    <div aria-hidden={hidden || undefined} className={`flex h-[360px] shrink-0 items-center gap-5 pr-5 ${hidden ? "motion-reduce:hidden" : ""}`}>
        <Tile className="h-[240px] w-[200px] bg-gradient-to-br from-rose to-postmark">
          <GraduationCap size={72} strokeWidth={1.4} className="text-white" />
        </Tile>

        <div className={`${card} -ml-14 w-[250px] self-start`}>
          <div className="text-[13px] font-semibold">Common ground</div>
          <div className="text-[11.5px] text-faded">Riya and {ranking[0]?.name}</div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[ranking[0]?.connection ?? "IIT Madras", "Observability", "Open source"].map((c) => (
              <span key={c} className="rounded-full bg-rose-soft px-2.5 py-0.5 text-[11.5px] font-medium text-rose-deep">{c}</span>
            ))}
          </div>
        </div>

        <Tile className="h-[300px] w-[300px] bg-[#ffd9e6] p-6">
          <div className="w-full space-y-2.5">
            {ranking.slice(0, 4).map((r, i) => (
              <div key={r.id} className="flex items-center gap-2.5 rounded-xl bg-white/80 px-3 py-2">
                <span className="tabular text-[12px] font-bold text-rose-deep">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-semibold text-ink">{r.name}</span>
                  <span className="block truncate text-[11px] text-faded">{r.company}</span>
                </span>
                <span className="h-1.5 w-10 overflow-hidden rounded-full bg-white"><span className="block h-full bg-rose" style={{ width: `${r.fit}%` }} /></span>
              </div>
            ))}
          </div>
        </Tile>

        <div className={`${card} -ml-16 w-[290px] self-end`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[13px] font-semibold">Your draft</div>
              <div className="text-[11.5px] text-faded">Every claim sourced</div>
            </div>
            <ArrowUpRight size={15} />
          </div>
          <p className="ruled mt-2 font-serif text-[14px] text-ink">
            I study at IIT Madras, where you did too.<sup className="ml-0.5 font-sans text-[9.5px] font-bold text-postmark">1</sup> I built tracelite, an OpenTelemetry exporter.<sup className="ml-0.5 font-sans text-[9.5px] font-bold text-postmark">2</sup>
          </p>
        </div>

        <Tile className="h-[230px] w-[230px] bg-[#c9f1dd]">
          <MailCheck size={70} strokeWidth={1.4} className="text-verified" />
        </Tile>

        <div className={`${card} -ml-14 w-[240px] self-start`}>
          <div className="text-[13px] font-semibold">Founder emails</div>
          <div className="text-[11.5px] text-faded">How far the search got</div>
          <div className="wide tabular mt-3 text-[34px]">{stats.confirmed}<span className="text-faded"> / {stats.founders}</span></div>
          <div className="text-[11.5px] text-faded">published or accepted by the mail server; the rest are labelled catch-all or rejected</div>
        </div>

        <Tile className="h-[280px] w-[220px] bg-night">
          <Send size={64} strokeWidth={1.4} className="text-[#ffc6da]" />
        </Tile>

        <div className={`${card} -ml-12 w-[250px] self-end`}>
          <div className="text-[13px] font-semibold">Pipeline</div>
          <div className="text-[11.5px] text-faded">From drafted to replied</div>
          <div className="mt-4 flex h-20 items-end gap-2">
            {[["Drafted", 100], ["Sent", 62], ["Follow-up", 40], ["Replied", 24]].map(([l, h]) => (
              <div key={l} className="flex flex-1 flex-col items-center gap-1">
                <span className="w-full rounded-t-md border-2 border-ink bg-[#ffc6da]" style={{ height: `${(Number(h) / 100) * 60}px` }} />
                <span className="text-[9.5px] text-faded">{l}</span>
              </div>
            ))}
          </div>
        </div>
    </div>
  );
}
