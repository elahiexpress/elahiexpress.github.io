"use client";

import { useEffect, useRef } from "react";
import { MessageCircle, Calculator, PackageCheck, Heart } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { getGsap } from "@/lib/gsap";

const ICONS = [MessageCircle, Calculator, PackageCheck, Heart];

export function HowItWorks() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);

  // Draw the connecting route and roll a parcel along it as the section scrolls by.
  useEffect(() => {
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const path = root.current!.querySelector<SVGPathElement>("[data-line]");
      const dot = root.current!.querySelector<SVGGElement>("[data-runner]");
      if (!path || !dot) return;
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 65%", end: "bottom 75%", scrub: 0.6 },
      });
      tl.to(path, { strokeDashoffset: 0, ease: "none" }, 0).to(
        dot,
        { ease: "none", motionPath: { path, align: path, alignOrigin: [0.5, 0.5] } },
        0
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="how-it-works" aria-labelledby="how-title" className="relative bg-soft py-24 sm:py-28 lg:py-32">
      <div className="container-x">
        <SectionHeading id="how-title" align="center" eyebrow={t.how.eyebrow} title={t.how.title} />

        <div className="relative mt-16">
          {/* desktop connecting line */}
          <svg aria-hidden viewBox="0 0 1200 80" preserveAspectRatio="none" className="absolute top-6 left-0 hidden h-20 w-full lg:block">
            <path d="M150 40 C 300 0, 450 80, 600 40 S 900 0, 1050 40" fill="none" stroke="#1729B8" strokeOpacity=".12" strokeWidth="3" strokeDasharray="6 8" />
            <path data-line d="M150 40 C 300 0, 450 80, 600 40 S 900 0, 1050 40" fill="none" stroke="#00C83E" strokeWidth="3" strokeLinecap="round" />
            <g data-runner>
              <rect x="-9" y="-9" width="18" height="18" rx="3" fill="#D29A5C" />
              <rect x="-2" y="-9" width="4" height="18" fill="#00C83E" />
            </g>
          </svg>

          <ol data-reveal-group className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.how.steps.map((s, i) => {
              const Icon = ICONS[i];
              return (
                <li key={s.title} data-reveal-item className="relative text-center">
                  <div className="group mx-auto flex size-28 items-center justify-center">
                    <span className="relative grid size-24 place-items-center rounded-full bg-white shadow-card ring-1 ring-line transition-transform duration-500 group-hover:scale-105">
                      <Icon aria-hidden className="size-9 text-brand-blue" strokeWidth={1.6} />
                      <span className="absolute -top-1 -right-1 grid size-9 place-items-center rounded-full bg-navy font-display text-sm font-bold text-white ring-4 ring-soft">
                        {i + 1}
                      </span>
                    </span>
                  </div>
                  <p className="sr-only">
                    {t.how.stepLabel} {i + 1}
                  </p>
                  <h3 className="mt-5 text-xl font-semibold text-navy">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-muted">{s.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
