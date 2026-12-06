"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Search } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";
import { AccountMenu, type Account } from "./account-menu";
import { NAV, isActive } from "./nav";

export function MobileTopBar({ account }: { account: Account }) {
  return (
    <header className="on-night sticky top-0 z-30 flex h-14 items-center justify-between bg-night px-4 text-night-text md:hidden">
      <Wordmark href="/app" />
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => window.dispatchEvent(new Event("knock:palette"))} className="rounded-lg p-2 text-night-faded hover:text-night-text" aria-label="Search">
          <Search size={18} />
        </button>
        <AccountMenu account={account} placement="down" compact />
      </div>
    </header>
  );
}

export function MobileTabs() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-rule bg-sheet/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Main">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(path, href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={clsx("flex flex-col items-center gap-1 pt-2.5 pb-2 text-[11px]", active ? "font-medium text-ink" : "text-faded")}>
            <Icon size={19} strokeWidth={active ? 2 : 1.6} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
