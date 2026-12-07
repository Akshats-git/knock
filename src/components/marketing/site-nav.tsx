"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Wordmark } from "@/components/brand/wordmark";

/** Wordmark on the left, one dark pill of links on the right. A light bar fades in behind it once you scroll. */
export function SiteNav({ onMethodPage = false }: { onMethodPage?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const link = "rounded-full px-3 py-1.5 text-[11.5px] font-semibold tracking-[0.06em] text-white/80 uppercase transition-colors duration-150 hover:text-white";
  return (
    <header className={clsx("fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300", scrolled && "bg-paper/80 shadow-[0_1px_0_var(--rule)] backdrop-blur-xl")}>
      <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between px-5 text-ink md:px-8">
        <Wordmark />
        <nav aria-label="Main" className="flex items-center gap-0.5 rounded-full bg-ink p-1 pl-2">
          <Link href="/#how" className={clsx(link, "hidden md:inline")}>How it works</Link>
          {!onMethodPage && <Link href="/method" className={link}>Method</Link>}
          <Link href="/sign-in" className={link}>Sign in</Link>
          {onMethodPage && (
            <Link href="/sign-up" className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-white py-1 pr-1 pl-3 text-[11.5px] font-semibold tracking-[0.06em] text-ink uppercase transition-colors duration-150 hover:bg-[#ffc6da]">
              Create account
              <span className="flex size-6 items-center justify-center rounded-full bg-ink text-white"><ArrowRight size={12} /></span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
