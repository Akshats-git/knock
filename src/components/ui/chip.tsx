import { clsx } from "clsx";
import { X } from "lucide-react";

export type ChipTone = "plain" | "ink" | "green" | "amber" | "red" | "outline";

export function Chip({ children, tone = "plain", onRemove, title, className }: { children: React.ReactNode; tone?: ChipTone; onRemove?: () => void; title?: string; className?: string }) {
  return (
    <span
      title={title}
      className={clsx(
        "inline-flex max-w-full items-center gap-1 rounded-full px-2.5 py-[3px] text-[12.5px] leading-[18px] font-medium",
        tone === "plain" && "bg-rule-soft text-ink",
        tone === "ink" && "bg-cobalt-soft text-cobalt-deep dark:text-cobalt",
        tone === "green" && "bg-verified/10 text-verified",
        tone === "amber" && "bg-amber/12 text-amber",
        tone === "red" && "bg-postmark/10 text-postmark",
        tone === "outline" && "text-faded shadow-[inset_0_0_0_1px_var(--rule)]",
        className,
      )}
    >
      {(tone === "green" || tone === "amber" || tone === "red") && <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden />}
      <span className="truncate">{children}</span>
      {onRemove && (
        <button type="button" onClick={onRemove} className="-mr-1 rounded-full p-0.5 opacity-55 transition-opacity hover:opacity-100" aria-label={`Remove ${typeof children === "string" ? children : "item"}`}>
          <X size={12} />
        </button>
      )}
    </span>
  );
}
