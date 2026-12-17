import { LanguageProvider } from "@/i18n/LanguageProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { ShippingOptions } from "@/components/sections/ShippingOptions";
import { International } from "@/components/sections/International";
import { WhyChoose } from "@/components/sections/WhyChoose";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Benefits } from "@/components/sections/Benefits";
import { Tracking } from "@/components/sections/Tracking";
import { QuoteForm } from "@/components/sections/QuoteForm";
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
        <Services />
        <ShippingOptions />
        <International />
        <WhyChoose />
        <HowItWorks />
        <Benefits />
        <Tracking />
        <QuoteForm />
        <Contact />
      </main>
      <SiteFooter />
      <ScrollEffects />
    </LanguageProvider>
  );
}
