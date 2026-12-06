"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { buttonCls } from "@/components/ui";

/** Sits on the night hero; gains a solid backing once the page scrolls. */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={clsx("on-night fixed inset-x-0 top-0 z-40 text-night-text transition-[background-color,box-shadow] duration-300", scrolled ? "bg-night/92 shadow-[0_1px_0_var(--night-rule)] backdrop-blur-md" : "bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 md:px-8">
        <Wordmark />
        <nav className="hidden items-center gap-8 text-[14px] text-night-faded md:flex" aria-label="Sections">
          <a href="#how" className="transition-colors hover:text-night-text">How it works</a>
          <a href="#emails" className="transition-colors hover:text-night-text">Finding emails</a>
          <Link href="/method" className="transition-colors hover:text-night-text">Data and method</Link>
        </nav>
        <div className="flex items-center gap-2">
                        <Link href="/sign-in" className="px-3 text-[14px] text-night-faded transition-colors hover:text-night-text">Sign in</Link>
              <Link href="/sign-up" className={buttonCls("light", "sm")}>Create account</Link>
        </div>
      </div>
    </header>
  );
}
