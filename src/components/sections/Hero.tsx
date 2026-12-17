"use client";

import dynamic from "next/dynamic";
import { ArrowRight, ArrowDown, Phone, Heart } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { BUSINESS, telHref, waHref } from "@/data/business";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

const HeroScene = dynamic(() => import("../visuals/HeroScene"), {
  ssr: false,
  loading: () => (
    <div aria-hidden className="absolute inset-0 grid place-items-center">
      <div className="aspect-square w-[56%] rounded-full border border-brand-blue/10" />
    </div>
  ),
});

export function Hero() {
  const { t, lang } = useI18n();
  const te = lang === "te";
  // Keep the heart on the same line as the last word.
  const cut = t.hero.line3.lastIndexOf(" ");
  const line3Head = cut > 0 ? t.hero.line3.slice(0, cut + 1) : "";
  const line3Tail = cut > 0 ? t.hero.line3.slice(cut + 1) : t.hero.line3;

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-24 lg:pt-32">
      {/* 3D: below the copy on small screens, filling the right side on large ones. */}
      <div className="relative order-2 -mt-4 h-[400px] sm:h-[480px] lg:absolute lg:inset-y-0 lg:right-0 lg:order-none lg:mt-0 lg:h-auto lg:w-[62%]">
        <HeroScene label={t.hero.visualLabel} />
      </div>

      <div className="wrap relative z-10 order-1 flex-1 lg:order-none lg:flex lg:items-center">
        <div className="max-w-[44rem] pt-6 lg:pt-0 lg:pb-16">
          <p className="kicker fade-up" style={{ ["--i" as string]: 0 }}>
            {t.hero.label}
          </p>
          <h1
            id="hero-title"
            className={`mt-6 font-display font-semibold text-navy ${
              te
                ? "text-[2.6rem] leading-[1.18] sm:text-6xl lg:text-[4.6rem]"
                : "text-[3.1rem] leading-[0.96] tracking-[-0.045em] sm:text-7xl lg:text-[6.2rem] xl:text-[6.9rem]"
            }`}
          >
            <span className="mask"><span style={{ ["--i" as string]: 0 }}>{t.hero.line1}</span></span>
            <span className="mask"><span style={{ ["--i" as string]: 1 }}>{t.hero.line2}</span></span>
            <span className="mask">
              <span style={{ ["--i" as string]: 2 }} className="text-brand-blue">
                {line3Head}
                <span className="whitespace-nowrap">
                  {line3Tail}
                  <Heart aria-hidden className="ml-2 inline size-[0.32em] -translate-y-[0.5em] fill-brand-red text-brand-red" />
                </span>
              </span>
            </span>
          </h1>
          <p className="lede fade-up mt-8 max-w-[30rem]" style={{ ["--i" as string]: 3 }}>
            {t.hero.body}
          </p>
          <div className="fade-up mt-9 flex flex-wrap items-center gap-3" style={{ ["--i" as string]: 4 }}>
            <a href="#quote" className="btn btn-green">
              {t.hero.ctaPrimary}
              <ArrowRight aria-hidden className="arrow size-4" />
            </a>
            <a href="#services" className="btn btn-line">
              {t.hero.ctaSecondary}
              <ArrowDown aria-hidden className="size-4" />
            </a>
          </div>
          <div className="fade-up mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-navy" style={{ ["--i" as string]: 5 }}>
            <a href={telHref} className="inline-flex items-center gap-2">
              <Phone aria-hidden className="size-4 text-brand-green-dark" />
              <span className="link-u">{BUSINESS.phoneDisplay}</span>
            </a>
            <a href={waHref(t.wa.hello)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
              <WhatsAppIcon className="size-4 text-brand-green-dark" />
              <span className="link-u">{t.nav.whatsapp}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Reach strip and the official tagline. */}
      <div className="wrap relative z-10 order-3 pb-8 lg:order-none">
        <div className="fade-up grid grid-cols-1 gap-6 border-t border-line pt-6 lg:grid-cols-12" style={{ ["--i" as string]: 6 }}>
          <div className="lg:col-span-7">
            <p className="sr-only">{t.hero.reachLabel}</p>
            <ul className="grid grid-cols-2 gap-y-3 sm:grid-cols-4">
              {t.hero.reach.map((r, i) => (
                <li key={r} className="flex items-center gap-2.5 text-sm font-semibold text-navy">
                  <span
                    aria-hidden
                    className="size-1.5 rounded-full"
                    style={{ background: ["#00C83E", "#00C83E", "#1729B8", "#1729B8"][i] }}
                  />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="font-display text-sm font-medium text-navy/70 italic" lang="en">
              {BUSINESS.tagline}
            </p>
            {t.brand.taglineLocal && <p className="mt-0.5 text-sm text-navy/55">{t.brand.taglineLocal}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
