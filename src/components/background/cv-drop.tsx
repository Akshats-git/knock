"use client";

import { useRef, useState } from "react";
import { clsx } from "clsx";
import { ArrowRight, Check, Loader2, RefreshCw } from "lucide-react";

/** Drag-and-drop plus a hidden file input. Renders its children as the drop surface. */
export function useCvPicker(onFile: (f: File) => void) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const dropProps = {
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(true); },
    onDragLeave: () => setOver(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(false);
      const f = e.dataTransfer.files[0];
      if (f) onFile(f);
    },
  };
  const picker = (
    <input ref={input} type="file" accept="application/pdf" hidden onChange={(e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) onFile(file);
    }} />
  );
  return { over, dropProps, picker, open: () => input.current?.click() };
}

/** The CV target at the top of the Background page: a pink sticker panel with a drawn CV sheet. Click or drop a PDF. */
export function CvUpload({ parsing, cvName, onFile }: { parsing: boolean; cvName: string | null; onFile: (f: File) => void }) {
  const { over, dropProps, picker, open } = useCvPicker(onFile);
  return (
    <>
      <div
        {...dropProps}
        role="button"
        tabIndex={parsing ? -1 : 0}
        aria-label={cvName ? `Replace your CV, ${cvName}` : "Upload your CV"}
        aria-busy={parsing}
        onClick={() => !parsing && open()}
        onKeyDown={(e) => {
          if (!parsing && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); }
        }}
        className={clsx(
          "group relative grid cursor-pointer items-center gap-8 overflow-hidden rounded-[28px] border-2 border-[#1f1418] px-6 py-8 text-[#1f1418] shadow-[5px_6px_0_#1f1418] transition-[background-color,transform,box-shadow] duration-200 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-10 sm:py-10",
          over ? "-translate-y-1 bg-white shadow-[7px_9px_0_#1f1418]" : "bg-pill hover:-translate-y-0.5 hover:shadow-[6px_8px_0_#1f1418]",
          parsing && "cursor-progress",
        )}
      >
        <div className="min-w-0">
          <span className="inline-block rounded-full border-[1.5px] border-[#1f1418] bg-white px-3 py-1 text-[10.5px] font-semibold tracking-[0.12em] uppercase">
            {cvName ? "CV attached" : "Fastest way in"}
          </span>
          <h2 className="display mt-4 text-[34px] sm:text-[46px]">
            {parsing ? "Reading your CV" : over ? "Let go to upload" : cvName ? "Your CV is in" : "Drop your CV here"}
          </h2>
          <p className="mt-2 max-w-[30rem] text-[14.5px] leading-[1.55] text-[#1f1418]/75">
            {parsing ? "Pulling out your colleges, work, skills and projects. A few seconds." : cvName ? "Check what we read below. Drop a new PDF to replace it." : "A PDF fills in everything below. It is read on this machine and never leaves it."}
          </p>
          {!parsing && (
            <span className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#1f1418] py-1 pr-1 pl-5 text-[14px] font-semibold text-white">
              {cvName ? "Replace PDF" : "Choose a PDF"}
              <span className="flex size-9 items-center justify-center rounded-full bg-white text-[#1f1418] transition-transform duration-200 group-hover:-rotate-45">
                {cvName ? <RefreshCw size={15} /> : <ArrowRight size={16} />}
              </span>
            </span>
          )}
        </div>
        <Sheet parsing={parsing} cvName={cvName} over={over} />
      </div>
      {picker}
    </>
  );
}

/** A drawn CV page, tilted like a sticker. It straightens when a file is dragged over and scans while reading. */
function Sheet({ parsing, cvName, over }: { parsing: boolean; cvName: string | null; over: boolean }) {
  return (
    <div aria-hidden className="relative mx-auto hidden h-[190px] w-[150px] sm:block">
      <div className={clsx("absolute inset-0 rounded-[14px] border-2 border-[#1f1418] bg-white shadow-[4px_5px_0_#1f1418] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]", over ? "rotate-0 scale-105" : "rotate-[7deg] group-hover:rotate-[3deg]")}>
        <div className="relative h-full overflow-hidden p-4">
          <div className="h-2.5 w-16 rounded-full bg-[#1f1418]" />
          <div className="mt-1.5 h-1.5 w-20 rounded-full bg-[#1f1418]/30" />
          {[88, 70, 80, 56, 76, 64].map((w, i) => (
            <div key={i} className={clsx("h-1.5 rounded-full bg-[#1f1418]/15", i === 0 || i === 3 ? "mt-4" : "mt-2")} style={{ width: `${w}%` }} />
          ))}
          {parsing && <div className="cv-scan absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent to-rose/30 motion-reduce:hidden" />}
        </div>
        <span className="absolute -bottom-3 left-1/2 max-w-[140px] -translate-x-1/2 truncate rounded-full border-[1.5px] border-[#1f1418] bg-white px-2.5 py-0.5 text-[11px] font-semibold">
          {parsing ? <Loader2 size={11} className="inline animate-spin motion-reduce:animate-none" /> : cvName ?? "cv.pdf"}
        </span>
        {cvName && !parsing && (
          <span className="absolute -top-3 -right-3 flex size-9 items-center justify-center rounded-full border-2 border-[#1f1418] bg-[#c9f1dd]">
            <Check size={16} className="text-[#1f1418]" />
          </span>
        )}
      </div>
    </div>
  );
}
