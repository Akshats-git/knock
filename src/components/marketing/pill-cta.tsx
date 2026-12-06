import Link from "next/link";
import { clsx } from "clsx";
import { ArrowRight } from "lucide-react";

/** Pink pill with an ink outline. On hover the label rolls up and the arrow turns. */
export function PillCta({ href, label, className, dark }: { href: string; label: string; className?: string; dark?: boolean }) {
  return (
    <Link
      href={href}
      className={clsx(
        "group inline-flex h-12 items-center gap-3 rounded-full border-2 bg-[#ffc6da] py-1 pr-1 pl-5 text-[14.5px] font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5",
        dark ? "border-white shadow-[3px_4px_0_#fff]" : "border-ink shadow-[3px_4px_0_var(--ink)]",
        className,
      )}
    >
      <span className="relative block h-[1.4em] overflow-hidden leading-[1.4em]">
        <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:transition-none">{label}</span>
        <span aria-hidden className="absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:transition-none">{label}</span>
      </span>
      <span className="flex size-9 items-center justify-center rounded-full bg-ink text-white transition-transform duration-200 group-hover:-rotate-45">
        <ArrowRight size={16} />
      </span>
    </Link>
  );
}
