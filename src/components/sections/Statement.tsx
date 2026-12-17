"use client";

import { useEffect, useRef } from "react";
import { getGsap } from "@/lib/gsap";
import { useI18n } from "@/i18n/LanguageProvider";
import { BUSINESS } from "@/data/business";
import { EmotionScene } from "../visuals/EmotionScene";

/** The brand promise as a large statement; words fill in as you scroll. */
export function Statement() {
  const { t, lang } = useI18n();
  const ref = useRef<HTMLParagraphElement>(null);
  const words = t.statement.text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el.querySelectorAll("[data-w]"),
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
        }
      );
    });
    return () => mm.revert();
  }, [lang]);

  return (
    <section aria-labelledby="statement-label" className="py-28 sm:py-36 lg:py-48">
      <div className="wrap grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <p id="statement-label" className="kicker">
            {t.statement.label}
          </p>
          <p className="mt-5 max-w-[16rem] font-display text-sm text-navy/60 italic" lang="en">
            {BUSINESS.tagline}
          </p>
        </div>
        <p
          ref={ref}
          className={`font-display font-medium text-navy lg:col-span-9 ${
            lang === "te"
              ? "text-[1.7rem] leading-[1.5] sm:text-4xl lg:text-[2.9rem]"
              : "text-[1.9rem] leading-[1.18] tracking-[-0.03em] sm:text-5xl lg:text-[3.6rem]"
          }`}
        >
          {words.map((w, i) => (
            <span key={`${w}-${i}`} data-w className="inline">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
      <div className="wrap mt-16 sm:mt-20 lg:mt-24">
        <div data-reveal className="mx-auto max-w-[1080px]">
          <EmotionScene label={t.statement.visualLabel} steps={t.statement.steps} />
        </div>
      </div>
    </section>
  );
}
