import { Sparks } from "@/components/brand/sparks";
import { Ground } from "@/components/marketing/ground";
import { Hero } from "@/components/marketing/hero";
import { OnePlace } from "@/components/marketing/one-place";
import { Ready } from "@/components/marketing/ready";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteNav } from "@/components/marketing/site-nav";
import { SmoothScroll } from "@/components/marketing/smooth-scroll";
import { landingStats, sampleLetter, sampleRanking } from "@/lib/landing";

export default function Landing() {
  return (
    <div className="force-light bg-paper text-ink">
      <SmoothScroll />
      <Sparks>
        <SiteNav />
        <main>
          <Hero />
          <Ground letter={sampleLetter()} />
          <OnePlace ranking={sampleRanking(4)} stats={landingStats()} />
          <Ready />
        </main>
        <SiteFooter />
      </Sparks>
    </div>
  );
}
