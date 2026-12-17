import { LanguageProvider } from "@/i18n/LanguageProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Hero } from "@/components/sections/Hero";
import { Statement } from "@/components/sections/Statement";
import { Services } from "@/components/sections/Services";
import { Reach } from "@/components/sections/Reach";
import { Packaging } from "@/components/sections/Packaging";
import { International } from "@/components/sections/International";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Tracking } from "@/components/sections/Tracking";
import { Contact } from "@/components/sections/Contact";
import { ScrollEffects } from "@/components/ScrollEffects";
import { SkipLink } from "@/components/SkipLink";

export default function Home() {
  return (
    <LanguageProvider>
      <SkipLink />
      <SiteHeader />
      <main id="main">
        <Hero />
        <Statement />
        <Services />
        <Reach />
        <Packaging />
        <International />
        <HowItWorks />
        <Tracking />
        <Contact />
      </main>
      <SiteFooter />
      <ScrollEffects />
    </LanguageProvider>
  );
}
