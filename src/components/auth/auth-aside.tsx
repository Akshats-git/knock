/** The night panel beside the auth form: one real sentence from the sample letter, with its source. */
export function AuthAside() {
  return (
    <aside className="on-night grain relative hidden overflow-hidden bg-night text-night-text lg:flex lg:flex-col lg:justify-center lg:gap-14 lg:p-16">
      <div aria-hidden className="pointer-events-none absolute -right-40 -bottom-40 h-[700px] w-[700px] rounded-full bg-[radial-gradient(closest-side,rgba(231,238,246,0.09),transparent)]" />
      <p className="display relative max-w-[16ch] text-[40px] xl:text-[48px]">Every line you send is one you can back up.</p>
      <figure className="relative">
        <div className="max-w-[440px] rotate-[-0.8deg] rounded-[4px] bg-[#e9eff7] p-7 text-[#0f1a3d] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
          <p className="ruled font-serif text-[18px]">
            I am a final-year student at IIT Madras, where you studied too.<sup className="ml-0.5 font-sans text-[10.5px] font-semibold text-[#d6322a]">1</sup> I built tracelite, a tiny OpenTelemetry exporter for Python scripts.<sup className="ml-0.5 font-sans text-[10.5px] font-semibold text-[#d6322a]">2</sup>
          </p>
        </div>
        <figcaption className="mt-6 space-y-1.5 text-[13px]">
          <div className="flex gap-2.5"><span className="font-semibold text-[#f0574e]">1</span><span className="text-night-faded">The founder&apos;s education, quoted from a public profile</span></div>
          <div className="flex gap-2.5"><span className="font-semibold text-[#f0574e]">2</span><span className="text-night-faded">From your CV</span></div>
        </figcaption>
      </figure>
    </aside>
  );
}
