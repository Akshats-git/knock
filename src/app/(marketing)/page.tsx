import { CompanyStrip } from "@/components/marketing/company-strip";
import { EmailProof } from "@/components/marketing/email-proof";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { SiteNav } from "@/components/marketing/site-nav";
import { ClosingCta, SiteFooter } from "@/components/marketing/site-footer";
import { Sparks } from "@/components/brand/sparks";
import { Statement } from "@/components/marketing/statement";
import { companyNames, landingStats, sampleLetter, sampleRanking } from "@/lib/landing";

export default function Landing() {
  const stats = landingStats();
  return (
    <div className="force-light">
      <Sparks>
        <SiteNav />
        <main>
          <Hero letter={sampleLetter()} stats={stats} />
          <CompanyStrip names={companyNames()} />
          <Statement />
          <HowItWorks ranking={sampleRanking(5)} />
          <EmailProof stats={stats} />
          <ClosingCta />
        </main>
        <SiteFooter />
      </Sparks>
    </div>
  );
}
