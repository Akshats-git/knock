import { EmailProof } from "@/components/marketing/email-proof";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { SiteNav } from "@/components/marketing/site-nav";
import { ClosingCta, SiteFooter } from "@/components/marketing/site-footer";
import { landingStats, sampleLetter, sampleRanking } from "@/lib/landing";

export default function Landing() {
  const stats = landingStats();
  return (
    <div className="force-light">
      <SiteNav />
      <main>
        <Hero letter={sampleLetter()} stats={stats} />
        <HowItWorks ranking={sampleRanking(5)} />
        <EmailProof stats={stats} />
        <ClosingCta />
      </main>
      <SiteFooter />
    </div>
  );
}
