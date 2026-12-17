"use client";

import { Boxes, Repeat, Building2, Gift, ArrowRight, BadgePercent } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { TiltCard } from "../ui/TiltCard";

const ICONS = [Boxes, Repeat, Building2, Gift];

export function Benefits() {
  const { t } = useI18n();
  return (
    <section id="benefits" aria-labelledby="benefits-title" className="relative py-24 sm:py-28 lg:py-32">
      <div className="container-x">
        <SectionHeading id="benefits-title" eyebrow={t.benefits.eyebrow} title={t.benefits.title} body={t.benefits.body} />

        <ul data-reveal-group className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.benefits.items.map((b, i) => {
            const Icon = ICONS[i];
            return (
              <li key={b.title} data-reveal-item>
                <TiltCard className="card h-full p-7 transition-shadow duration-300 hover:shadow-lift">
                  <span className="grid size-12 place-items-center rounded-xl bg-navy text-brand-green transition-colors duration-300 group-hover:bg-brand-blue">
                    <Icon aria-hidden className="size-6" />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold text-navy">{b.title}</h3>
                  <p className="mt-2 text-[0.96rem] leading-relaxed text-muted">{b.body}</p>
                </TiltCard>
              </li>
            );
          })}
        </ul>
        <p data-reveal className="mt-5 text-sm text-muted">
          {t.benefits.note}
        </p>

        {/* Banner with red accent */}
        <div
          data-reveal
          className="relative mt-14 overflow-hidden rounded-[2rem] bg-brand-blue px-7 py-10 text-white sm:px-12 sm:py-12"
        >
          <div aria-hidden className="absolute inset-0 opacity-30">
            <div className="absolute -top-24 -right-10 size-72 rounded-full border-[28px] border-white/10" />
            <div className="absolute -bottom-28 left-1/3 size-72 rounded-full border-[28px] border-brand-green/30" />
          </div>
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-5">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-red shadow-[0_12px_30px_-10px_rgb(229_37_42/0.8)]">
                <BadgePercent aria-hidden className="size-7" />
              </span>
              <div>
                <p className="font-display text-2xl font-semibold sm:text-3xl">{t.benefits.banner}</p>
                <p className="mt-2 max-w-xl text-white/80">{t.benefits.bannerBody}</p>
              </div>
            </div>
            <a href="#quote" className="btn btn-primary shrink-0 self-start md:self-auto">
              {t.benefits.bannerCta}
              <ArrowRight aria-hidden className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
