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
    <aside className="on-night sticky top-0 hidden h-dvh flex-col bg-night px-3 pt-5 pb-3 text-night-text md:flex">
      <Wordmark href="/app" className="px-2" />
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("knock:palette"))}
        className="mt-7 flex h-9 items-center gap-2 rounded-lg px-2.5 text-[13px] text-night-faded shadow-[inset_0_0_0_1px_var(--night-rule)] transition-colors hover:text-night-text"
      >
        <Search size={14} /> Search
        <span className="ml-auto rounded-[5px] px-1.5 text-[11px] shadow-[inset_0_0_0_1px_var(--night-rule)]">Ctrl K</span>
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
                active ? "bg-night-2 font-medium text-night-text" : "text-night-faded hover:bg-night-2/60 hover:text-night-text",
              )}
            >
              {active && <span aria-hidden className="absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-[#f0574e]" />}
              <Icon size={16} strokeWidth={1.75} />
              {label}
              {n ? <span className="tabular ml-auto text-[12px] text-night-faded">{n}</span> : null}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-3">
        <p className="px-2.5 text-[12px] leading-snug text-night-faded">Test mode. Emails go only to your own inbox.</p>
        <div className="border-t border-night-rule pt-3">
          <AccountMenu account={account} />
        </div>
      </div>
    </aside>
  );
}
