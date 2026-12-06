import type { Metadata } from "next";
import { MethodContent } from "@/components/data/method-content";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteNav } from "@/components/marketing/site-nav";

export const metadata: Metadata = { title: "Knock data and method" };

export default function MethodPage() {
  return (
    <div className="force-light min-h-dvh bg-paper text-ink">
      <SiteNav />
      <main className="mx-auto max-w-[1280px]">
        <div className="px-4 pt-28 pb-10 md:px-10 md:pt-36">
          <h1 className="display max-w-[18ch] text-[44px] md:text-[60px]">The data behind every letter, and how sure we are of it.</h1>
          <p className="mt-5 max-w-[60ch] text-[16px] leading-relaxed text-faded">Which startups are in the list and why, where each founder fact came from, and exactly how far the founder email search got.</p>
        </div>
        <MethodContent />
      </main>
      <SiteFooter />
    </div>
  );
}
