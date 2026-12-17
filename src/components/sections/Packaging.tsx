"use client";

import { useEffect, useRef } from "react";
import { getGsap } from "@/lib/gsap";
import { useI18n } from "@/i18n/LanguageProvider";
import { asset } from "@/lib/asset";

/**
 * The packaging strength, told as a CSS 3D box that packs itself as you
 * scroll: the gift drops in on cushioning, the flaps close, tape seals it and
 * the label goes on. Reduced motion shows the finished parcel.
 */
export function Packaging() {
  const { t, lang } = useI18n();
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const { gsap } = getGsap();
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    const steps = q("[data-step]");

    const build = (pin: boolean) => {
      gsap.set(q(".pk-item"), { y: -260, opacity: 0 });
      gsap.set(q(".pk-cushion"), { opacity: 0 });
      gsap.set(q(".pk-tape > i"), { scaleX: 0 });
      gsap.set(q(".pk-label"), { scale: 0, rotation: -8 });
      gsap.set(steps, { opacity: 0.3 });
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: pin
          ? { trigger: el, start: "top top", end: "+=200%", scrub: 0.8, pin: el.querySelector<HTMLElement>("[data-pin]") ?? true }
          : { trigger: q(".pk-scene")[0], start: "top 85%", end: "bottom 30%", scrub: 0.8 },
      });
      tl.to(steps[0], { opacity: 1, duration: 0.2 }, 0)
        .to(q(".pk-cushion"), { opacity: 1, duration: 0.5 }, 0)
        .to(q(".pk-item"), { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 0.2)
        .to(steps[0], { opacity: 0.3, duration: 0.2 }, 1)
        .to(steps[1], { opacity: 1, duration: 0.2 }, 1)
        .to(q(".pk-flap-f"), { rotationX: 90, duration: 0.8 }, 1)
        .to(q(".pk-flap-b"), { rotationX: -90, duration: 0.8 }, 1.15)
        .to(q(".pk-box"), { rotationY: -28, duration: 2.6, ease: "none" }, 0.6)
        .to(steps[1], { opacity: 0.3, duration: 0.2 }, 2)
        .to(steps[2], { opacity: 1, duration: 0.2 }, 2)
        .to(q(".pk-tape > i"), { scaleX: 1, duration: 0.7 }, 2)
        .to(steps[2], { opacity: 0.3, duration: 0.2 }, 3)
        .to(steps[3], { opacity: 1, duration: 0.2 }, 3)
        .to(q(".pk-label"), { scale: 1, rotation: -3, duration: 0.5, ease: "back.out(2)" }, 3)
        .to({}, { duration: 0.4 });
    };

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => build(true));
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => build(false));
    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(q(".pk-flap-f"), { rotationX: 90 });
      gsap.set(q(".pk-flap-b"), { rotationX: -90 });
      gsap.set(q(".pk-tape > i"), { scaleX: 1 });
    });
    return () => mm.revert();
  }, [lang]);

  return (
    <section ref={section} id="packaging" aria-labelledby="packaging-title" className="relative bg-paper">
      <div data-pin className="flex min-h-[100svh] items-center py-24 lg:h-[100svh] lg:py-0">
        <div className="wrap grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:col-start-1">
            <p className="kicker">{t.packaging.label}</p>
            <h2 id="packaging-title" className="display mt-6 max-w-[12ch]">
              {t.packaging.title}
            </h2>
            <p className="lede mt-6 max-w-md">{t.packaging.body}</p>
            <ol className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 lg:max-w-md">
              {t.packaging.steps.map((s) => (
                <li key={s.title} data-step className="border-t border-navy/20 pt-3">
                  <span className="block font-display text-base font-semibold text-navy">{s.title}</span>
                  <span className="mt-0.5 block text-sm text-muted">{s.body}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div role="img" aria-label={t.packaging.visualLabel} className="pk-scene relative grid h-[380px] place-items-center sm:h-[460px] lg:h-[540px]">
              <div className="pk-box">
                <div className="pk-bottom" />
                <div className="pk-back" />
                <div className="pk-left" />
                <div className="pk-cushion" />
                <div className="pk-item" />
                <div className="pk-right" />
                <div className="pk-front">
                  <div className="pk-label">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset("/brand/elahi-express-logo-480.webp")} alt="" className="w-full" />
                  </div>
                </div>
                <div className="pk-flap pk-flap-b" />
                <div className="pk-flap pk-flap-f" />
                <div className="pk-tape"><i /></div>
              </div>
              <div aria-hidden className="pk-shadow" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
