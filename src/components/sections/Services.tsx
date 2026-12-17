"use client";

import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { waHref } from "@/data/business";
import { ServiceGlyph } from "../ui/ServiceGlyph";

export function Services() {
  const { t, lang } = useI18n();
  const te = lang === "te";
  return (
    <section id="services" aria-labelledby="services-title" className="border-t border-line py-24 sm:py-32">
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p data-reveal className="kicker">{t.services.label}</p>
            <h2 id="services-title" data-reveal className="display mt-6 max-w-[14ch]">
              {t.services.title}
            </h2>
          </div>
          <p data-reveal className="lede lg:col-span-4 lg:pb-3">{t.services.body}</p>
        </div>

        <ol className="mt-16 border-t border-navy/80 sm:mt-20">
          {t.services.items.map((s, i) => (
            <li key={s.key} data-reveal className="group relative border-b border-line">
              <span
                aria-hidden
                className="absolute inset-0 origin-left scale-x-0 bg-paper transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
              />
              <div className="relative grid grid-cols-[2.5rem_1fr_auto] items-start gap-x-4 gap-y-2 py-7 sm:py-9 lg:grid-cols-12 lg:items-center lg:gap-x-8">
                <span className="pt-2 font-display text-xs font-semibold text-navy/40 tabular-nums lg:col-span-1 lg:pt-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3
                  className={`font-display font-semibold text-navy transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 lg:col-span-5 ${
                    te ? "text-2xl leading-snug sm:text-3xl lg:text-[2.2rem]" : "text-[1.7rem] leading-tight tracking-[-0.03em] sm:text-4xl lg:text-[2.6rem]"
                  }`}
                >
                  {s.title}
                </h3>
                <ServiceGlyph
                  name={s.key}
                  className="row-span-2 size-12 text-navy sm:size-14 lg:order-last lg:col-span-1 lg:row-span-1 lg:ml-auto lg:size-16"
                />
                <div className="col-start-2 lg:col-span-5 lg:col-start-auto">
                  <p className="max-w-md text-[0.98rem] leading-relaxed text-muted">{s.body}</p>
                  <a
                    href={waHref(`${t.wa.about} ${s.title}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green-dark transition-opacity duration-300 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
                  >
                    {t.services.ask}
                    <ArrowUpRight aria-hidden className="size-4" />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
