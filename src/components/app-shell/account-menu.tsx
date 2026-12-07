"use client";

import { flushSaves } from "@/lib/store";
import { finishAccountChange } from "@/lib/account-navigation";

import { toast } from "sonner";
import { AnimatePresence, motion } from "motion/react";
import { clsx } from "clsx";
import { LogOut, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isDark, setTheme } from "./theme";

export interface Account { name: string; email: string }

const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

/** Avatar button that opens theme and sign-out. Opens upward from the sidebar, downward from the mobile bar. */
export function AccountMenu({ account, placement = "up", compact }: { account: Account; placement?: "up" | "down"; compact?: boolean }) {
  const [signingOut, setSigningOut] = useState(false);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => setDark(isDark());
    read();
    window.addEventListener("knock:theme", read);
    return () => window.removeEventListener("knock:theme", read);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  async function signOut() {
    setSigningOut(true);
    try {
      await flushSaves();
      const res = await fetch("/api/auth/sign-out", { method: "POST" });
      if (!res.ok) throw new Error();
      finishAccountChange("/");
    } catch {
      toast.error("Could not sign out. Check your connection and try again.");
      setSigningOut(false);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${account.name}`}
        className={clsx("flex w-full items-center gap-2.5 rounded-lg text-left transition-colors duration-150 hover:bg-rule-soft", compact ? "p-1" : "px-2 py-2")}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-pill text-[12px] font-semibold text-[#1f1418] shadow-[inset_0_0_0_1.5px_#1f1418]">{initials(account.name)}</span>
        {!compact && (
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium">{account.name}</span>
            <span className="block truncate text-[11.5px] text-faded">{account.email}</span>
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: placement === "up" ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: placement === "up" ? 6 : -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={clsx(
              "absolute z-50 w-56 rounded-xl bg-sheet p-1.5 text-ink shadow-lift",
              placement === "up" ? "bottom-full left-0 mb-2 origin-bottom-left" : "top-full right-0 mt-2 origin-top-right",
            )}
          >
            {compact && (
              <div className="border-b border-rule-soft px-2.5 pt-1.5 pb-2.5">
                <div className="truncate text-[13px] font-medium">{account.name}</div>
                <div className="truncate text-[12px] text-faded">{account.email}</div>
              </div>
            )}
            <button role="menuitem" type="button" onClick={() => setTheme(!dark)} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] hover:bg-rule-soft">
              {dark ? <Sun size={15} className="text-faded" /> : <Moon size={15} className="text-faded" />} {dark ? "Light theme" : "Dark theme"}
            </button>
            <button role="menuitem" type="button" disabled={signingOut} onClick={signOut} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] hover:bg-rule-soft">
              <LogOut size={15} className="text-faded" /> {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
