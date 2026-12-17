"use client";

import { ArrowUpRight, Phone } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { BUSINESS, mailHref, mapsHref, telHref, waHref } from "@/data/business";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { QuoteForm } from "./QuoteForm";
import { ShopArt } from "../visuals/IsoArt";

export function Contact() {
  const { t } = useI18n();
  const row = "grid gap-1 border-t border-line py-5 sm:grid-cols-[7.5rem_1fr] sm:gap-6";
  const lbl = "pt-1 text-[0.8rem] font-semibold text-navy/50";

  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-paper py-28 sm:py-36">
      <div className="wrap grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p data-reveal className="kicker">{t.contact.label}</p>
          <h2 id="contact-title" data-reveal className="display mt-6 max-w-[10ch]">
            {t.contact.title}
          </h2>
          <p data-reveal className="lede mt-6 max-w-md">{t.contact.body}</p>
          <div data-reveal className="mt-10 max-w-[420px]">
            <ShopArt />
          </div>

          <dl data-reveal className="mt-12 border-b border-line">
            <div className={row}>
              <dt className={lbl}>{t.contact.phone}</dt>
              <dd>
                <a href={telHref} className="font-display text-2xl font-semibold tracking-tight text-navy sm:text-3xl">
                  <span className="link-u">{BUSINESS.phoneDisplay}</span>
                </a>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={telHref} className="btn btn-ink !min-h-10 !px-4 text-sm">
                    <Phone aria-hidden className="size-4" />
                    {t.contact.callAction}
                  </a>
                  <a href={waHref(t.wa.hello)} target="_blank" rel="noopener noreferrer" className="btn btn-green !min-h-10 !px-4 text-sm">
                    <WhatsAppIcon className="size-4" />
                    {t.contact.whatsappAction}
                  </a>
                </div>
              </dd>
            </div>
            <div className={row}>
              <dt className={lbl}>{t.contact.email}</dt>
              <dd>
                <a href={mailHref} className="text-lg font-semibold text-navy">
                  <span className="link-u">{BUSINESS.email}</span>
                </a>
              </dd>
            </div>
            <div className={row}>
              <dt className={lbl}>{t.contact.address}</dt>
              <dd>
                <address className="text-[1.02rem] leading-relaxed text-navy not-italic" lang="en">
                  {BUSINESS.addressLines.map((l) => (
                    <span key={l} className="block">
                      {l}
                    </span>
                  ))}
                </address>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-blue"
                >
                  <span className="link-u">{t.contact.directions}</span>
                  <ArrowUpRight aria-hidden className="size-4" />
                </a>
              </dd>
            </div>
            <div className={row}>
              <dt className={lbl}>{t.contact.hours}</dt>
              <dd className="text-[1.02rem] text-navy">{t.contact.hoursValue}</dd>
            </div>
          </dl>
        </div>

        <div data-reveal className="lg:col-span-6 lg:col-start-7">
          <QuoteForm />
        </div>
      </div>
    </section>
  );
}
