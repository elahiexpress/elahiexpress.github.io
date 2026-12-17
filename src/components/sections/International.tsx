"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { getGsap } from "@/lib/gsap";
import { useI18n } from "@/i18n/LanguageProvider";
import { waHref } from "@/data/business";
import { RouteMap } from "../visuals/RouteMap";

/** Navy full-bleed chapter that opens out of a rounded frame as it scrolls in. */
export function International() {
  const { t } = useI18n();
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { clipPath: "inset(7% 5% 7% 5% round 40px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 15%", scrub: 0.6 },
        }
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="international" aria-labelledby="intl-title">
      <div ref={frame} className="relative overflow-hidden bg-navy text-white">
        <div className="wrap grid grid-cols-1 items-center gap-14 py-28 sm:py-36 lg:grid-cols-12 lg:py-44">
          <div className="lg:col-span-5">
            <p data-reveal className="kicker !text-white/55">{t.international.label}</p>
            <h2 id="intl-title" data-reveal className="display mt-6 max-w-[12ch] !text-white">
              {t.international.title}
            </h2>
            <p data-reveal className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-white/70 sm:text-lg">
              {t.international.body}
            </p>
            <a
              data-reveal
              href={waHref(t.wa.international)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-green mt-10"
            >
              {t.international.cta}
              <ArrowUpRight aria-hidden className="arrow size-4" />
            </a>
          </div>
          <div className="lg:col-span-7">
            <RouteMap variant="dark" drawOnScroll label={t.international.mapLabel} className="w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
