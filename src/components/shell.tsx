"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Database, KanbanSquare, Moon, Search, Sun, UserRound, Users } from "lucide-react";
import { clsx } from "clsx";
import { Suspense, useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { CommandPalette } from "./command-palette";
import { QueuePanel } from "./queue-panel";
import { Kbd } from "./ui";

const NAV = [
  { href: "/app/background", label: "You", icon: UserRound },
  { href: "/app/founders", label: "Founders", icon: Users },
  { href: "/app/pipeline", label: "Pipeline", icon: KanbanSquare },
  { href: "/app/data", label: "Data", icon: Database },
];

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" className={clsx("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <rect x="1.5" y="4.5" width="19" height="13" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2 5.5l9 6.5 9-6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="17" cy="16" r="4" fill="var(--postmark)" />
      </svg>
      <span className="text-[17px]">Knock</span>
    </Link>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const read = () => setDark(document.documentElement.classList.contains("dark"));
    read();
    window.addEventListener("knock:theme", read); // the command palette can toggle it too
    return () => window.removeEventListener("knock:theme", read);
  }, []);
  return (
    <button
      type="button"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem("knock:theme", next ? "dark" : "light");
      }}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-faded hover:bg-rule-soft hover:text-ink"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  const sentCount = Object.values(state.pipeline).filter((p) => ["sent", "replied", "call", "closed"].includes(p.stage)).length;

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[200px_1fr]">
      {/* Desktop rail */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-rule bg-paper px-3 py-5 md:flex">
        <Wordmark className="px-2" />
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("knock:palette"))}
          className="mt-6 flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-faded shadow-[0_0_0_1px_var(--rule)] hover:text-ink"
        >
          <Search size={14} /> Search <span className="ml-auto"><Kbd>Ctrl K</Kbd></span>
        </button>
        <Suspense fallback={<div className="mt-4 h-36" />}>
          <RailNav sentCount={sentCount} />
        </Suspense>
        <div className="mt-auto space-y-3 px-2">
          {state.profile.name && (
            <p className="truncate text-xs text-faded">
              Writing as <span className="text-ink">{state.profile.name}</span>
            </p>
          )}
          <div className="flex items-center justify-between">
            <p className="text-xs leading-snug text-faded">Test mode: emails go only to you.</p>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-rule bg-paper/95 px-4 py-3 backdrop-blur md:hidden">
        <Wordmark />
        <div className="flex items-center gap-2">
          <span className="text-xs text-faded">Test mode</span>
          <ThemeToggle />
        </div>
      </header>

      <main className="min-w-0 pb-20 md:pb-0">{children}</main>

      <Suspense>
        <MobileTabs />
      </Suspense>
      <CommandPalette />
      <QueuePanel />
    </div>
  );
}

function RailNav({ sentCount }: { sentCount: number }) {
  const path = usePathname();
  return (
    <nav className="mt-4 flex flex-col gap-0.5" aria-label="Main">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[14px] transition-colors duration-150",
              active ? "bg-sheet font-medium text-ink shadow-[0_0_0_1px_var(--rule)]" : "text-faded hover:bg-rule-soft hover:text-ink",
            )}
          >
            <Icon size={16} strokeWidth={1.75} />
            {label}
            {label === "Pipeline" && sentCount > 0 && <span className="tabular ml-auto text-xs text-faded">{sentCount}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileTabs() {
  const path = usePathname();
  return (
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-rule bg-sheet md:hidden" aria-label="Main">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={clsx("flex flex-col items-center gap-0.5 py-2 text-[11px]", active ? "text-ink" : "text-faded")}>
              <Icon size={18} strokeWidth={active ? 2 : 1.6} />
              {label}
            </Link>
          );
        })}
      </nav>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-rule px-4 py-5 sm:flex-row sm:items-end sm:justify-between md:px-8 md:py-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight md:text-xl">{title}</h1>
        {sub && <p className="mt-1 text-faded">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
