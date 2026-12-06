import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";

export function SiteFooter() {
  return (
    <footer className="bg-paper">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 border-t border-rule px-5 py-10 text-[13.5px] text-faded md:flex-row md:items-center md:justify-between md:px-8">
        <span className="text-ink"><Wordmark /></span>
        <Link href="/method" className="hover:text-ink">Data and method</Link>
      </div>
    </footer>
  );
}
