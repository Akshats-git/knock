import Link from "next/link";
import { DemoButton } from "@/components/auth/demo-button";
import { Wordmark } from "@/components/brand/wordmark";
import { buttonCls } from "@/components/ui";

export function ClosingCta() {
  return (
    <section className="bg-paper">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-8 px-5 py-24 md:px-8 lg:flex-row lg:items-end lg:justify-between lg:py-28">
        <h2 className="display max-w-[14ch] text-[38px] sm:text-[52px]">Your first letter is five minutes away.</h2>
        <div className="flex flex-wrap gap-3">
                        <Link href="/sign-up" className={buttonCls("primary", "lg")}>Create your account</Link>
              <DemoButton size="lg" variant="secondary">Try the demo</DemoButton>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-paper">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-5 py-10 text-[13.5px] text-faded md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-4 text-ink">
          <Wordmark />
        </div>
        <p className="max-w-md">Test mode only. Emails go to your own confirmed inbox, never to a founder.</p>
        <nav className="flex gap-6" aria-label="Footer">
          <Link href="/method" className="hover:text-ink">Data and method</Link>
          <Link href="/sign-in" className="hover:text-ink">Sign in</Link>
        </nav>
      </div>
    </footer>
  );
}
