import Link from "next/link";

/** Brush-script wordmark and a line about Knock on the left, links on the right. */
export function SiteFooter() {
  return (
    <footer className="bg-[#f1e8ea]">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-8 px-5 py-12 md:flex-row md:items-end md:justify-between md:px-8 md:py-14">
        <div>
          <div aria-hidden className="font-[family-name:var(--font-script)] text-[64px] leading-[1.1] text-night md:text-[84px]">Knock</div>
          <p className="mt-2 max-w-[24rem] text-[13.5px] leading-[1.55] text-ink/70">Find founders of Indian startups you share ground with. Write each a short, true, sourced email.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] font-medium text-ink">
          <Link href="/method" className="hover:text-rose-deep">Data and method</Link>
          <Link href="/sign-in" className="hover:text-rose-deep">Sign in</Link>
          <Link href="/sign-up" className="hover:text-rose-deep">Create account</Link>
        </nav>
      </div>
    </footer>
  );
}
