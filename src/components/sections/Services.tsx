"use client";

import { Bike, Truck, Plane, FileText, House, HandHeart, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { TiltCard } from "../ui/TiltCard";

const ICONS = [Bike, Truck, Plane, FileText, House, HandHeart];
const TONES = [
  { bg: "bg-brand-green/10", fg: "text-brand-green-dark", bar: "bg-brand-green", glow: "0,200,62" },
  { bg: "bg-brand-blue/10", fg: "text-brand-blue", bar: "bg-brand-blue", glow: "23,41,184" },
  { bg: "bg-brand-blue/10", fg: "text-brand-blue", bar: "bg-brand-blue", glow: "23,41,184" },
  { bg: "bg-brand-green/10", fg: "text-brand-green-dark", bar: "bg-brand-green", glow: "0,200,62" },
  { bg: "bg-brand-green/10", fg: "text-brand-green-dark", bar: "bg-brand-green", glow: "0,200,62" },
  { bg: "bg-brand-red/10", fg: "text-brand-red", bar: "bg-brand-red", glow: "229,37,42" },
];

export function Services() {
  const { t } = useI18n();
  return (
    <section id="services" aria-labelledby="services-title" className="relative bg-soft py-24 sm:py-28 lg:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="services-title" eyebrow={t.services.eyebrow} title={t.services.title} body={t.services.body} />
          <a data-reveal href="#quote" className="btn btn-blue shrink-0 self-start lg:self-auto">
            {t.services.learnMore}
            <ArrowUpRight aria-hidden className="size-4" />
          </a>
        </div>

        <ul data-reveal-group className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.services.items.map((item, i) => {
            const Icon = ICONS[i];
            const tone = TONES[i];
            const featured = i < 3;
            return (
              <li key={item.title} data-reveal-item className={featured && i === 2 ? "sm:col-span-2 lg:col-span-1" : ""}>
                <TiltCard
                  glow={tone.glow}
                  className="card h-full p-7 transition-shadow duration-300 hover:shadow-lift sm:p-8"
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`grid size-14 place-items-center rounded-2xl ${tone.bg} transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110`}
                    >
                      <Icon aria-hidden className={`size-7 ${tone.fg}`} strokeWidth={1.8} />
                    </span>
                    <span className="font-display text-sm font-semibold text-navy/25">0{i + 1}</span>
                  </div>
                  <h3 className="mt-7 text-xl font-semibold text-navy">{item.title}</h3>
                  <p className="mt-3 text-[0.98rem] leading-relaxed text-muted">{item.body}</p>
                  <span
                    aria-hidden
                    className={`mt-7 block h-1 w-10 rounded-full ${tone.bar} transition-all duration-500 group-hover:w-24`}
                  />
                </TiltCard>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
