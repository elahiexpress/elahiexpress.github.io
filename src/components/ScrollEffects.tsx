"use client";

import { useEffect } from "react";
import { getGsap } from "@/lib/gsap";
import { useI18n } from "@/i18n/LanguageProvider";

/**
 * Global scroll-triggered reveals:
 *  - [data-reveal]        fades/slides an element in when it enters the viewport
 *  - [data-reveal-group]  staggers its [data-reveal-item] children
 * Respects prefers-reduced-motion through gsap.matchMedia.
 */
export function ScrollEffects() {
  const { lang } = useI18n();

  useEffect(() => {
    const { gsap, ScrollTrigger } = getGsap();
    const mm = gsap.matchMedia();

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { reduce } = ctx.conditions as { motion: boolean; reduce: boolean };
        const singles = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        if (reduce) {
          gsap.set(singles, { opacity: 1, y: 0 });
          gsap.set("[data-reveal-item]", { opacity: 1 });
          return;
        }
        singles.forEach((el) => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            delay: Number(el.dataset.revealDelay ?? 0),
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>("[data-reveal-item]");
          gsap.fromTo(
            items,
            { opacity: 0, y: 36, scale: 0.98 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.09,
              clearProps: "transform",
              scrollTrigger: { trigger: group, start: "top 85%", once: true },
            }
          );
        });
      }
    );

    // Fonts change line lengths (especially Telugu); recalc positions.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  useEffect(() => {
    const { ScrollTrigger } = getGsap();
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [lang]);

  return null;
}
