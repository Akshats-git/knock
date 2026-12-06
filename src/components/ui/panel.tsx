import { clsx } from "clsx";

/** A white surface on the page. Title row is optional; padding is the caller's. */
export function Panel({ title, aside, children, className, as: Tag = "section" }: { title?: React.ReactNode; aside?: React.ReactNode; children: React.ReactNode; className?: string; as?: "section" | "div" }) {
  return (
    <Tag className={clsx("rounded-xl bg-sheet shadow-panel", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-rule-soft px-5 py-3.5">
          <h2 className="text-[14px] font-semibold">{title}</h2>
          {aside && <div className="text-[12.5px] text-faded">{aside}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}
