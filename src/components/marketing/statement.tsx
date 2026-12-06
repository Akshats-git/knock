"use client";

import ScrollReveal from "@/components/reactbits/ScrollReveal";

/** The argument, read word by word as you scroll. */
export function Statement() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-[1000px] px-5 py-24 md:px-8 lg:py-32">
        <ScrollReveal textClassName="display text-[30px] leading-[1.18] sm:text-[42px] lg:text-[50px]" baseOpacity={0.12} enableBlur blurStrength={4} baseRotation={0}>
          Most cold emails are ignored because they could have gone to anyone. Knock only lets you write sentences you can back up, to people you genuinely share something with.
        </ScrollReveal>
      </div>
    </section>
  );
}
