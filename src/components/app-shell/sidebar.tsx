"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Search } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import { AccountMenu, type Account } from "./account-menu";
import { NAV, isActive } from "./nav";

export function Sidebar({ account, counts }: { account: Account; counts: Partial<Record<string, number>> }) {
  const path = usePathname();
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col border-r border-rule bg-sheet px-3 pt-5 pb-3 md:flex">
      <Wordmark href="/app" className="px-2" />
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("knock:palette"))}
        className="mt-7 flex h-9 items-center gap-2 rounded-lg bg-paper px-2.5 text-[13px] text-faded shadow-[inset_0_0_0_1px_var(--rule)] transition-colors hover:text-ink"
      >
        <Search size={14} /> Search
        <span className="ml-auto rounded-[5px] bg-sheet px-1.5 text-[11px] shadow-[inset_0_0_0_1px_var(--rule)]">Ctrl K</span>
      </button>
      <nav className="mt-5 flex flex-col gap-0.5" aria-label="Main">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(path, href);
          const n = counts[href];
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] transition-colors duration-150",
                active ? "bg-cobalt-soft font-medium text-cobalt-deep dark:text-cobalt" : "text-faded hover:bg-rule-soft hover:text-ink",
              )}
            >
                            <Icon size={16} strokeWidth={1.75} />
              {label}
              {n ? <span className="tabular ml-auto rounded-full bg-sheet px-1.5 text-[11.5px] text-faded shadow-[inset_0_0_0_1px_var(--rule)]">{n}</span> : null}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-3">
        <p className="mx-1 rounded-lg bg-highlight/70 px-2.5 py-2 text-[12px] leading-snug text-ink/80">Test mode. Emails go only to your own inbox.</p>
        <div className="border-t border-rule pt-3">
          <AccountMenu account={account} />
        </div>
      </div>
    </aside>
  );
}
