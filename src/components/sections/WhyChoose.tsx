"use client";

import { HandHeart, ShieldCheck, Globe2, Headset, ReceiptIndianRupee, Building2 } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { Parcel3D } from "../visuals/Parcel3D";

const ICONS = [HandHeart, ShieldCheck, Globe2, Headset, ReceiptIndianRupee, Building2];

export function WhyChoose() {
  const { t } = useI18n();
  return (
    <section id="why" aria-labelledby="why-title" className="relative py-24 sm:py-28 lg:py-32">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionHeading id="why-title" eyebrow={t.why.eyebrow} title={t.why.title} />
            {/* Brand promise card with the code-drawn parcel */}
            <div
              data-reveal
              className="relative mt-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-green to-[#00a63a] p-8 text-navy"
            >
              <div aria-hidden className="absolute -right-10 -bottom-10 size-48 rounded-full bg-white/15" />
              <p className="relative max-w-[14rem] font-display text-2xl leading-snug font-bold">{t.footer.tagline}</p>
              <div className="relative mt-4 flex justify-end">
                <div className="animate-float">
                  <Parcel3D size={84} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <ul data-reveal-group className="grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 lg:col-span-8">
          {t.why.items.map((item, i) => {
            const Icon = ICONS[i];
            return (
              <li
                key={item.title}
                data-reveal-item
                className="group relative bg-white p-8 transition-colors duration-300 hover:bg-soft sm:p-10"
              >
                <span
                  aria-hidden
                  className="absolute top-0 left-0 h-1 w-0 bg-gradient-to-r from-brand-green to-brand-blue transition-all duration-500 group-hover:w-full"
                />
                <Icon aria-hidden className="size-8 text-brand-blue transition-transform duration-500 group-hover:scale-110" strokeWidth={1.6} />
                <h3 className="mt-6 text-xl font-semibold text-navy">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
