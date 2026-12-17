"use client";

import { ArrowUp } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { Logo } from "./ui/Logo";
import { LanguageSwitcher } from "./ui/LanguageSwitcher";

const NAV = [
  { href: "#services", key: "services" },
  { href: "#shipping", key: "shipping" },
  { href: "#international", key: "international" },
  { href: "#how-it-works", key: "howItWorks" },
  { href: "#tracking", key: "tracking" },
  { href: "#quote", key: "quote" },
  { href: "#contact", key: "contact" },
] as const;

export function SiteFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-navy text-white">
      <div aria-hidden className="h-1.5 bg-gradient-to-r from-brand-green via-brand-blue to-brand-red" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 lg:py-20">
        <div className="md:col-span-5">
          <div className="inline-block rounded-2xl bg-white px-4 py-3">
            <Logo className="h-10 w-auto" />
          </div>
          <p className="mt-6 max-w-sm font-display text-xl leading-snug font-semibold">{t.footer.tagline}</p>
          <p className="mt-4 max-w-sm text-sm text-white/55">{t.footer.phase}</p>
          <LanguageSwitcher tone="dark" className="mt-6 w-max" />
        </div>
        <nav aria-label={t.footer.explore} className="md:col-span-3">
          <p className="text-sm font-bold tracking-wide text-brand-green">{t.footer.explore}</p>
          <ul className="mt-5 space-y-3">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="text-white/75 transition-colors hover:text-white">
                  {t.nav[n.key]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="text-sm font-bold tracking-wide text-brand-green">{t.footer.services}</p>
          <ul className="mt-5 space-y-3">
            {t.footer.serviceLinks.map((s) => (
              <li key={s}>
                <a href="#services" className="text-white/75 transition-colors hover:text-white">
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-start justify-between gap-4 py-6 text-sm text-white/55 sm:flex-row sm:items-center">
          <p>
            © {year} {t.footer.company}. {t.footer.rights}
          </p>
          <a href="#top" className="inline-flex items-center gap-2 font-semibold text-white/80 hover:text-white">
            {t.footer.backToTop}
            <ArrowUp aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
