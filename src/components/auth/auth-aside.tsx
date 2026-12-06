"use client";

import TextType from "@/components/reactbits/TextType";
import Threads from "@/components/reactbits/Threads";
import GlareHover from "@/components/reactbits/GlareHover";

const LINES = [
  "I am a final-year student at IIT Madras, where you studied too.",
  "I built tracelite, a tiny OpenTelemetry exporter for Python scripts.",
  "Would you be open to a 15-minute call about an internship?",
];

/** Cobalt panel beside the auth form: a letter typing itself over drifting threads. */
export function AuthAside() {
  return (
    <aside className="on-night relative hidden overflow-hidden bg-night text-white lg:flex lg:flex-col lg:justify-center lg:gap-12 lg:p-16">
      <div className="absolute inset-0 opacity-60">
        <Threads
          color="#ffffff"
          amplitude={1.4}
          distance={0.25}
          lineCount={22}
          enableMouseInteraction
        />
      </div>
      <p className="display relative max-w-[16ch] text-[40px] xl:text-[50px]">
        Every line you send is one you can back up.
      </p>
      <GlareHover
        width="100%"
        background="#ffffff"
        borderRadius="16px"
        borderColor="transparent"
        glareColor="#3355ff"
        glareOpacity={0.18}
        className="relative max-w-[460px] rotate-[-1deg] shadow-[0_40px_80px_-30px_rgba(10,20,120,0.6)]"
      >
        <div className="w-full p-7 text-ink">
          <div className="mb-3 flex items-center justify-between text-[12.5px] text-faded">
            <span>To Pranay Prateek, SigNoz</span>
            <span className="rounded-full bg-[#fff1e8] px-2 py-0.5 font-medium text-postmark">
              Sourced
            </span>
          </div>
          <TextType
            as="p"
            text={LINES}
            className="min-h-[5.4rem] font-serif text-[19px] leading-[1.8rem]"
            typingSpeed={38}
            pauseDuration={1800}
            deletingSpeed={18}
            cursorCharacter="|"
            cursorColor="#3355ff"
            loop
          />
        </div>
      </GlareHover>
    </aside>
  );
}
