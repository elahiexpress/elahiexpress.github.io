"use client";

import { useEffect, useRef } from "react";
import { getGsap } from "@/lib/gsap";
import { useI18n } from "@/i18n/LanguageProvider";

const RINGS = [
  { r: 62, color: "#00C83E" },
  { r: 128, color: "#00C83E" },
  { r: 196, color: "#1729B8" },
  { r: 262, color: "#1729B8" },
];

/**
 * Local → state → national → international as rings widening from
 * Pulivendula. On large screens the section pins and each ring draws as you
 * scroll; elsewhere everything is shown at once.
 */
export function Reach() {
  const { t, lang } = useI18n();
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    const rings = el.querySelectorAll<SVGCircleElement>("[data-ring]");
    const labels = el.querySelectorAll<SVGGElement>("[data-ring-label]");
    const stages = el.querySelectorAll<HTMLElement>("[data-stage]");
    const orbit = el.querySelector<SVGGElement>("[data-orbit]");

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      rings.forEach((c) => {
        const len = 2 * Math.PI * Number(c.getAttribute("r"));
        gsap.set(c, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.set(labels, { autoAlpha: 0, y: 8 });
      gsap.set(stages, { opacity: 0.28 });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: { trigger: el, start: "top top", end: "+=220%", scrub: 0.8, pin: el.querySelector<HTMLElement>("[data-pin]") ?? true },
      });
      rings.forEach((c, i) => {
        tl.to(c, { strokeDashoffset: 0, duration: 1 }, i)
          .to(labels[i], { autoAlpha: 1, y: 0, duration: 0.4 }, i + 0.5)
          .to(stages[i], { opacity: 1, duration: 0.3 }, i);
        if (i > 0) tl.to(stages[i - 1], { opacity: 0.28, duration: 0.3 }, i);
      });
      tl.to(stages[stages.length - 1], { opacity: 1, duration: 0.2 }, rings.length);
      if (orbit) {
        gsap.to(orbit, { rotation: 360, svgOrigin: "300 300", duration: 22, ease: "none", repeat: -1 });
      }
    });

    mm.add("(max-width: 1023px), (prefers-reduced-motion: reduce)", () => {
      gsap.set(rings, { strokeDashoffset: 0, strokeDasharray: "none" });
      gsap.set(labels, { autoAlpha: 1, y: 0 });
      gsap.set(stages, { opacity: 1 });
    });

    return () => mm.revert();
  }, [lang]);

  return (
    <section ref={section} id="reach" aria-labelledby="reach-title" className="relative bg-white">
      <div data-pin className="flex min-h-[100svh] items-center py-24 lg:h-[100svh] lg:py-0">
        <div className="wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="kicker">{t.reach.label}</p>
            <h2 id="reach-title" className="display mt-6 max-w-[11ch]">
              {t.reach.title}
            </h2>
            <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-1 lg:gap-5">
              {t.reach.stages.map((s, i) => (
                <li key={s.label} data-stage className="grid grid-cols-[5.5rem_1fr] gap-4 border-t border-line pt-4 lg:grid-cols-[7rem_1fr]">
                  <span className="text-sm font-semibold" style={{ color: RINGS[i].color === "#00C83E" ? "#008F2C" : "#1729B8" }}>
                    {s.label}
                  </span>
                  <span>
                    <span className="block font-display text-lg font-semibold text-navy">{s.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{s.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7">
            <svg viewBox="0 0 600 600" role="img" aria-label={t.reach.visualLabel} className="mx-auto block w-full max-w-[640px]">
              {RINGS.map((ring) => (
                <circle key={`bg${ring.r}`} cx="300" cy="300" r={ring.r} fill="none" stroke="#101828" strokeOpacity="0.06" />
              ))}
              {RINGS.map((ring) => (
                <circle
                  key={ring.r}
                  data-ring
                  cx="300"
                  cy="300"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth="1.5"
                  transform="rotate(-90 300 300)"
                />
              ))}
              {RINGS.map((ring, i) => (
                <g key={`l${ring.r}`} data-ring-label>
                  <rect x={300 - 54} y={300 - ring.r - 12} width="108" height="24" rx="12" fill="#fff" />
                  <text
                    x="300"
                    y={300 - ring.r + 5}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="600"
                    fill={ring.color === "#00C83E" ? "#008F2C" : "#1729B8"}
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    {t.reach.stages[i].label}
                  </text>
                </g>
              ))}
              <g data-orbit>
                <rect x={300 + 262 - 9} y="291" width="18" height="18" rx="3" fill="#C99A62" />
                <rect x={300 + 262 - 2} y="291" width="4" height="18" fill="#00C83E" />
              </g>
              <circle cx="300" cy="300" r="22" fill="#E5252A" fillOpacity="0.1" />
              <circle cx="300" cy="300" r="7" fill="#E5252A" />
              <text x="300" y="340" textAnchor="middle" fontSize="15" fontWeight="600" fill="#101828" style={{ fontFamily: "var(--font-sans)" }}>
                {t.reach.origin}
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
