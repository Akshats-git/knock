import { clsx } from "clsx";

/** A pressable pill for multi-select filters and options. */
export function TogglePill({ on, onClick, children, disabled }: { on: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        "h-8 rounded-full px-3 text-[13px] transition-[background-color,color,box-shadow] duration-150 disabled:opacity-40",
        on ? "bg-cobalt font-medium text-white" : "bg-sheet text-faded shadow-[inset_0_0_0_1px_var(--rule)] hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--ink-faded)]",
      )}
    >
      {children}
    </button>
  );
}
