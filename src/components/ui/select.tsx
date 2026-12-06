import { clsx } from "clsx";
import { ChevronDown } from "lucide-react";

export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <span className="relative inline-flex">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className={clsx(
          "h-8 appearance-none rounded-full bg-sheet pr-8 pl-3 text-[13px] shadow-[inset_0_0_0_1px_var(--rule)] outline-none hover:shadow-[inset_0_0_0_1px_var(--ink-faded)]",
          value ? "font-medium text-ink" : "text-faded",
        )}
      >
        <option value="">{label}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-faded" />
    </span>
  );
}
