import type { Metadata } from "next";
import { MethodContent } from "@/components/data/method-content";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteNav } from "@/components/marketing/site-nav";

export const metadata: Metadata = { title: "Knock data and method" };

export default function MethodPage() {
  return (
    <div className="force-light min-h-dvh bg-paper text-ink">
      <SiteNav onMethodPage />
      <main className="pt-24 md:pt-28">
        <MethodContent />
      </main>
      <SiteFooter />
    </div>
  );
}
