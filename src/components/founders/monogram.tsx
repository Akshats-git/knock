import { clsx } from "clsx";

/** Initials in an inland-paper disc. Real headshots are out: no photo rights for founders. */
export function Monogram({ name, size = 34, className }: { name: string; size?: number; className?: string }) {
  const ini = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return (
    <span
      aria-hidden
      className={clsx("inline-flex shrink-0 items-center justify-center rounded-full bg-inland font-serif text-ink shadow-[inset_0_0_0_1px_var(--rule)]", className)}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {ini}
    </span>
  );
}
