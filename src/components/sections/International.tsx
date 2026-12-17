"use client";

import { useEffect, useRef } from "react";
import { House, ClipboardList, PlaneTakeoff, Heart } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { RouteMap } from "../visuals/RouteMap";
import { getGsap } from "@/lib/gsap";

const ICONS = [House, ClipboardList, PlaneTakeoff, Heart];

/**
 * Dark "journey" section. On desktop the steps light up one by one as the
 * user scrolls (GSAP ScrollTrigger scrub); on mobile they simply reveal.
 */
export function International() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const el = root.current!;
      const steps = el.querySelectorAll<HTMLElement>("[data-step]");
      const progress = el.querySelector<HTMLElement>("[data-progress]");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el.querySelector("[data-journey]"), start: "top 70%", end: "bottom 55%", scrub: 0.5 },
      });
      tl.fromTo(progress, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: steps.length });
      steps.forEach((s, i) => {
        tl.fromTo(
          s,
          { opacity: 0.35 },
          { opacity: 1, duration: 0.5 },
          i
        ).fromTo(s.querySelector("[data-dot]"), { scale: 0.6, backgroundColor: "rgba(255,255,255,0.1)" }, { scale: 1, backgroundColor: "#00C83E", duration: 0.5 }, i);
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={root}
      id="international"
      aria-labelledby="international-title"
      className="relative isolate overflow-hidden bg-navy py-24 text-white sm:py-28 lg:py-36"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -top-60 right-0 size-[40rem] rounded-full bg-brand-blue/40 blur-[120px]" />
        <div className="absolute bottom-0 -left-40 size-[30rem] rounded-full bg-brand-green/15 blur-[120px]" />
      </div>

      <div className="container-x">
        <SectionHeading
          id="international-title"
          tone="dark"
          eyebrow={t.international.eyebrow}
          title={t.international.title}
          body={t.international.body}
        />

        <div className="mt-16 grid items-center gap-14 lg:grid-cols-12" data-journey>
          <ol className="relative lg:col-span-5">
            <span aria-hidden className="absolute top-4 bottom-4 left-[1.45rem] w-px bg-white/10" />
            <span
              aria-hidden
              data-progress
              className="absolute top-4 bottom-4 left-[1.45rem] w-px origin-top bg-gradient-to-b from-brand-green to-brand-blue"
            />
            {t.international.steps.map((s, i) => {
              const Icon = ICONS[i];
              return (
                <li key={s.title} data-step className="relative flex gap-6 pb-10 last:pb-0">
                  <span
                    data-dot
                    className="relative z-10 grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/15"
                  >
                    <Icon aria-hidden className="size-5 text-white" />
                  </span>
                  <div data-reveal className="pt-1">
                    <h3 className="text-xl font-semibold text-white">{s.title}</h3>
                    <p className="mt-2 max-w-md text-white/70">{s.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div data-reveal className="relative lg:col-span-7">
            <div className="rounded-[2rem] bg-white/[0.04] p-4 ring-1 ring-white/10 backdrop-blur-sm sm:p-8">
              <RouteMap
                label={t.international.mapLabel}
                variant="dark"
                drawOnScroll
                planeRoutes={[0, 2, 3]}
                destinations={["london", "newYork", "dubai", "sydney", "singapore", "jeddah", "toronto"]}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
