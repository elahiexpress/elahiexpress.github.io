"use client";

import { ArrowUp, Heart } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { BUSINESS, mailHref, telHref, waHref } from "@/data/business";
import { Logo } from "./ui/Logo";
import { LanguageSwitcher } from "./ui/LanguageSwitcher";

const LINKS = [
  { href: "#services", key: "services" },
  { href: "#packaging", key: "packaging" },
  { href: "#international", key: "international" },
  { href: "#tracking", key: "track" },
  { href: "#contact", key: "contact" },
] as const;

export function SiteFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  return (
    <footer className="bg-white pt-24 sm:pt-32">
      <div className="wrap">
        <p
          lang="en"
          data-reveal
          className="font-display text-[2.6rem] leading-[0.98] font-semibold tracking-[-0.045em] text-navy sm:text-7xl lg:text-[7.2rem]"
        >
          Carrying the Emotions
          <br />
          With Lots of{" "}
          <span className="whitespace-nowrap">
            <span className="text-brand-blue">Love.</span>
            <Heart aria-hidden className="ml-2 inline size-[0.3em] -translate-y-[0.5em] fill-brand-red text-brand-red" />
          </span>
        </p>
        {t.brand.taglineLocal && <p className="mt-4 text-lg text-navy/60">{t.brand.taglineLocal}</p>}

        <div className="mt-20 grid grid-cols-1 gap-12 border-t border-line pt-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo className="h-12 w-auto" />
            <p className="mt-5 text-sm font-semibold text-navy">{t.footer.company}</p>
            <p className="mt-1 max-w-xs text-sm text-muted">{t.footer.note}</p>
            <LanguageSwitcher className="mt-6 inline-flex" />
          </div>
          <nav aria-label={t.footer.explore} className="lg:col-span-3 lg:col-start-6">
            <p className="text-[0.8rem] font-semibold text-navy/50">{t.footer.explore}</p>
            <ul className="mt-4 space-y-2.5">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-[0.98rem] font-medium text-navy">
                    <span className="link-u">{t.nav[l.key]}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-4">
            <p className="text-[0.8rem] font-semibold text-navy/50">{t.footer.reachUs}</p>
            <ul className="mt-4 space-y-2.5 text-[0.98rem] font-medium text-navy">
              <li>
                <a href={telHref}><span className="link-u">{BUSINESS.phoneDisplay}</span></a>
              </li>
              <li>
                <a href={waHref(t.wa.hello)} target="_blank" rel="noopener noreferrer">
                  <span className="link-u">{t.nav.whatsapp}</span>
                </a>
              </li>
              <li>
                <a href={mailHref}><span className="link-u">{BUSINESS.email}</span></a>
              </li>
              <li>
                <address className="text-sm leading-relaxed font-normal text-muted not-italic" lang="en">
                  {BUSINESS.addressLines.join(" ")}
                </address>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-16 bg-navy text-white/70">
        <div className="wrap flex flex-col gap-3 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {BUSINESS.name}. {t.footer.rights}
          </p>
          <a href="#top" className="inline-flex items-center gap-2 font-semibold text-white">
            {t.footer.backToTop}
            <ArrowUp aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
