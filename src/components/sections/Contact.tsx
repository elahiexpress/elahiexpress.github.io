"use client";

import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";

const ICONS = { address: MapPin, phone: Phone, email: Mail, hours: Clock } as const;

/** Contact details are placeholders until the business supplies them; nothing here pretends to be clickable. */
export function Contact() {
  const { t } = useI18n();
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative bg-soft py-24 sm:py-28 lg:py-32">
      <div className="container-x">
        <SectionHeading id="contact-title" eyebrow={t.contact.eyebrow} title={t.contact.title} body={t.contact.body} />

        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <ul data-reveal-group className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {t.contact.cards.map((c) => {
              const Icon = ICONS[c.key as keyof typeof ICONS];
              return (
                <li key={c.key} data-reveal-item className="card flex items-center gap-5 p-6">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-green/12">
                    <Icon aria-hidden className="size-5 text-brand-green-dark" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-muted">{c.title}</p>
                    <p className="mt-0.5 font-semibold text-navy/45 italic">{c.value}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-navy/5 px-2.5 py-1 text-[0.7rem] font-bold text-navy/50">
                    {t.contact.pending}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Illustrated map placeholder (no real location yet) */}
          <figure data-reveal className="relative min-h-[320px] overflow-hidden rounded-[2rem] bg-white ring-1 ring-line lg:col-span-7">
            <svg viewBox="0 0 700 440" role="img" aria-label={t.contact.mapLabel} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
              <rect width="700" height="440" fill="#EEF3F0" />
              <path d="M0 120 C 200 140, 300 60, 700 90" stroke="#fff" strokeWidth="22" fill="none" />
              <path d="M0 330 C 220 300, 420 380, 700 320" stroke="#fff" strokeWidth="26" fill="none" />
              <path d="M180 0 C 200 150, 150 300, 210 440" stroke="#fff" strokeWidth="18" fill="none" />
              <path d="M480 0 C 450 160, 520 280, 470 440" stroke="#fff" strokeWidth="18" fill="none" />
              <path d="M0 230 L 700 210" stroke="#fff" strokeWidth="10" fill="none" />
              <rect x="40" y="150" width="110" height="60" rx="10" fill="#DCEBE1" />
              <rect x="560" y="120" width="110" height="70" rx="10" fill="#DCEBE1" />
              <rect x="250" y="250" width="180" height="50" rx="10" fill="#E3E8F7" />
              <circle cx="600" cy="390" r="40" fill="#CFE4F7" />
              <g transform="translate(340 205)">
                <circle r="44" fill="#E5252A" opacity=".12" className="origin-center animate-pulse-ring [transform-box:fill-box]" />
                <path d="M0 -48c-15 0-27 12-27 27 0 20 27 45 27 45s27-25 27-45c0-15-12-27-27-27z" fill="#E5252A" />
                <circle cy="-21" r="9" fill="#fff" />
              </g>
            </svg>
            <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-5 shadow-card backdrop-blur sm:inset-x-6 sm:bottom-6">
              <p className="font-semibold text-navy">{t.contact.mapTitle}</p>
              <p className="mt-1 text-sm text-muted">{t.contact.mapBody}</p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
