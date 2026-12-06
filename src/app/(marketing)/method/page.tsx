import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { MethodContent } from "@/components/data/method-content";
import { SiteFooter } from "@/components/marketing/site-footer";
import { buttonCls } from "@/components/ui";

export const metadata: Metadata = { title: "Knock data and method" };

export default function MethodPage() {
  return (
    <div className="force-light min-h-dvh bg-paper text-ink">
      <header className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 md:px-10">
        <Wordmark />
        <Link href="/sign-up" className={buttonCls("primary", "sm")}>Create account</Link>
      </header>
      <main className="mx-auto max-w-[1280px]">
        <div className="px-4 pt-10 pb-10 md:px-10 md:pt-16">
          <h1 className="display max-w-[18ch] text-[44px] md:text-[60px]">The data behind every letter, and how sure we are of it.</h1>
          <p className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-faded">Which startups are in the list and why, where each founder fact came from, and exactly how far the founder email search got.</p>
        </div>
        <MethodContent />
      </main>
      <SiteFooter />
    </div>
  );
}
