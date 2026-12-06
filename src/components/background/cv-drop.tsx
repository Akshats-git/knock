"use client";

import { useRef, useState } from "react";
import { clsx } from "clsx";
import { FileText, Loader2, Upload } from "lucide-react";

export function CvDrop({ parsing, cvName, onFile }: { parsing: boolean; cvName: string | null; onFile: (f: File) => void }) {
  const [over, setOver] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={clsx(
        "flex items-center gap-4 rounded-xl border border-dashed p-5 transition-colors duration-150",
        over ? "border-ink bg-sheet" : "border-rule bg-sheet/70 hover:border-faded/60",
      )}
    >
      <span className={clsx("flex size-11 shrink-0 items-center justify-center rounded-full", cvName ? "bg-verified/10 text-verified" : "bg-rule-soft text-faded")}>
        {parsing ? <Loader2 size={18} className="animate-spin motion-reduce:animate-none" /> : cvName ? <FileText size={18} /> : <Upload size={18} />}
      </span>
      <div className="min-w-0 flex-1">
        {parsing ? (
          <p className="font-medium">Reading your CV</p>
        ) : (
          <p className="font-medium">
            {cvName ? <span className="truncate">{cvName}</span> : "Drop your CV here"}
          </p>
        )}
        <p className="mt-0.5 text-[12.5px] text-faded">{cvName ? "Drop another PDF to replace it." : "A text PDF up to 5 MB. Parsed on the server and saved in this browser."}</p>
      </div>
      <button type="button" onClick={() => ref.current?.click()} disabled={parsing} className="shrink-0 rounded-full bg-sheet px-3.5 py-1.5 text-[13px] font-medium shadow-[inset_0_0_0_1px_var(--rule)] hover:shadow-[inset_0_0_0_1px_var(--ink-faded)] disabled:opacity-50">
        Choose PDF
      </button>
      <input ref={ref} type="file" accept="application/pdf" hidden onChange={(e) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        if (file) onFile(file);
      }} />
    </div>
  );
}
