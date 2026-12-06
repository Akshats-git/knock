"use client";

import Link from "next/link";
import { DemoButton } from "@/components/auth/demo-button";
import { Wordmark } from "@/components/brand/wordmark";
import Magnet from "@/components/reactbits/Magnet";
import { buttonCls } from "@/components/ui";

export function ClosingCta() {
  return (
    <section className="bg-paper">
      <div className="mx-auto max-w-[1200px] px-5 py-20 md:px-8 lg:py-28">
        <div className="relative overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#fff1e8,#ffe1cc_45%,#e8ecff)] px-6 py-14 sm:px-12 lg:flex lg:items-end lg:justify-between lg:px-16 lg:py-20">
          <h2 className="display max-w-[14ch] text-[38px] sm:text-[54px]">Your first letter is five minutes away.</h2>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-0">
            <Magnet padding={60} magnetStrength={4}>
              <Link href="/sign-up" className={buttonCls("primary", "lg")}>Create your account</Link>
            </Magnet>
            <DemoButton size="lg" variant="secondary">Try the demo</DemoButton>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-paper">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 border-t border-rule px-5 py-10 text-[13.5px] text-faded md:flex-row md:items-center md:justify-between md:px-8">
        <span className="text-ink"><Wordmark /></span>
        <p className="max-w-md">Test mode only. Emails go to your own confirmed inbox, never to a founder.</p>
        <nav className="flex gap-6" aria-label="Footer">
          <Link href="/method" className="hover:text-ink">Data and method</Link>
          <Link href="/sign-in" className="hover:text-ink">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
