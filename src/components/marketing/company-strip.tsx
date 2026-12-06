"use client";

import LogoLoop from "@/components/reactbits/LogoLoop";

/** The startups in the list, as a slow marquee of names. No logos: we have no rights to them. */
export function CompanyStrip({ names }: { names: string[] }) {
  return (
    <section className="border-b border-rule bg-sheet py-10" aria-label="Startups in the list">
      <p className="mx-auto max-w-[1200px] px-5 text-[13.5px] text-faded md:px-8">Founders from {names.length} Indian startups, each chosen by hand</p>
      <div className="mt-6">
        <LogoLoop
          logos={names.map((n) => ({ node: <span className="font-serif text-[26px] tracking-[-0.01em] text-ink/75 sm:text-[30px]">{n}</span>, title: n }))}
          speed={40}
          gap={56}
          logoHeight={36}
          fadeOut
          fadeOutColor="#ffffff"
          pauseOnHover
          scaleOnHover
          ariaLabel="Startups in the list"
        />
      </div>
    </section>
  );
}
