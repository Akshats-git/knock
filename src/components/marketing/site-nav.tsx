"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { buttonCls } from "@/components/ui";

/** White text over the cobalt hero; turns into a white bar once the page scrolls past it. */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,color] duration-300",
        scrolled ? "bg-sheet/85 text-ink shadow-[0_1px_0_var(--rule)] backdrop-blur-xl" : "on-night bg-transparent text-white",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 md:px-8">
        <Wordmark />
        <nav className={clsx("hidden items-center gap-8 text-[14px] md:flex", scrolled ? "text-faded" : "text-white/80")} aria-label="Sections">
          <a href="#how" className={clsx("transition-colors", scrolled ? "hover:text-ink" : "hover:text-white")}>How it works</a>
          <a href="#emails" className={clsx("transition-colors", scrolled ? "hover:text-ink" : "hover:text-white")}>Finding emails</a>
          <Link href="/method" className={clsx("transition-colors", scrolled ? "hover:text-ink" : "hover:text-white")}>Data and method</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/sign-in" className={clsx("px-3 text-[14px] transition-colors", scrolled ? "text-faded hover:text-ink" : "text-white/80 hover:text-white")}>Sign in</Link>
          <Link href="/sign-up" className={buttonCls(scrolled ? "primary" : "light", "sm")}>Create account</Link>
        </div>
      </div>
    </header>
  );
}
