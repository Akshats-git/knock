import Link from "next/link";
import { clsx } from "clsx";

/** Serif wordmark with a postmark ring as its mark. */
export function Wordmark({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={clsx("inline-flex items-center gap-2", className)} aria-label="Knock home">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
        <circle cx="13" cy="13" r="11.5" fill="none" stroke="var(--postmark)" strokeWidth="1.6" />
        <circle cx="13" cy="13" r="8.6" fill="none" stroke="var(--postmark)" strokeWidth="0.9" strokeDasharray="1.6 1.8" />
        <path d="M7.5 10.2h11v6.6h-11z M7.8 10.5l5.2 3.6 5.2-3.6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
      <span className="font-serif text-[22px] leading-none tracking-[-0.02em]">Knock</span>
    </Link>
  );
}
