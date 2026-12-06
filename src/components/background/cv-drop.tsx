"use client";

import { useRef, useState } from "react";
import { clsx } from "clsx";
import { FileUp, Loader2 } from "lucide-react";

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

/** First visit: one large target for the CV. */
export function CvStart({ parsing, onFile, onManual }: { parsing: boolean; onFile: (f: File) => void; onManual: () => void }) {
  const { over, dropProps, picker, open } = useCvPicker(onFile);
  return (
    <div className="mx-auto max-w-[640px] px-4 pt-6 pb-20 text-center md:pt-14">
      <div
        {...dropProps}
        className={clsx(
          "relative overflow-hidden rounded-[28px] border-2 border-dashed px-6 py-14 transition-[border-color,transform] duration-200 sm:px-12 sm:py-20",
          over ? "scale-[1.01] border-rose bg-rose-soft/60" : "border-rose/25 bg-sheet",
        )}
      >
        <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(212,42,102,0.14),transparent)]" />
        <span className="relative mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose to-postmark text-white shadow-[0_14px_30px_-12px_rgba(212,42,102,0.7)]">
          {parsing ? <Loader2 size={26} className="animate-spin motion-reduce:animate-none" /> : <FileUp size={26} />}
        </span>
        <h2 className="display relative mt-6 text-[30px] sm:text-[38px]">{parsing ? "Reading your CV" : "Start with your CV"}</h2>
        <p className="relative mt-2 text-[15px] text-faded">{parsing ? "This takes a few seconds." : "Drop a PDF here. It stays on this machine."}</p>
        {!parsing && (
          <button type="button" onClick={open} className="relative mt-7 inline-flex h-12 items-center rounded-full bg-rose px-7 text-[15px] font-medium text-white shadow-[0_10px_24px_-10px_rgba(212,42,102,0.8)] transition-colors duration-150 hover:bg-rose-deep">
            Choose a PDF
          </button>
        )}
        {picker}
      </div>
      {!parsing && (
        <button type="button" onClick={onManual} className="mt-5 text-[14px] text-faded underline decoration-rule underline-offset-4 hover:text-ink">
          No CV handy? Fill it in yourself
        </button>
      )}
    </div>
  );
}
