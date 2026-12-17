"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { ArrowRight, ArrowDown, House, ShieldCheck, Globe2, Heart, Plane } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { RouteMap } from "../visuals/RouteMap";
import { Parcel3D } from "../visuals/Parcel3D";
import { getGsap } from "@/lib/gsap";

const CHIP_ICONS = [House, ShieldCheck, Globe2];

export function Hero() {
  const { t, lang } = useI18n();
  const visualRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Parallax depth on scroll for the visual layers (desktop only).
  useEffect(() => {
    const { gsap } = getGsap();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const layers = visualRef.current?.querySelectorAll<HTMLElement>("[data-depth]");
      layers?.forEach((el) => {
        gsap.to(el, {
          yPercent: Number(el.dataset.depth) * -30,
          ease: "none",
          scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom top", scrub: 0.6 },
        });
      });
    });
    return () => mm.revert();
  }, []);

  const lines = [t.hero.line1, t.hero.line2, t.hero.line3];

  return (
    <section ref={sectionRef} id="top" className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-32 lg:pt-36 lg:pb-24">
      {/* Background: soft brand light + fine grid */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 -left-40 size-[38rem] rounded-full bg-brand-green/12 blur-3xl" />
        <div className="absolute top-10 -right-40 size-[42rem] rounded-full bg-brand-blue/10 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.5] [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgb(16 24 40 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(16 24 40 / 0.05) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
      </div>

      <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Copy */}
        <div className="lg:col-span-6 xl:col-span-6">
          <p className="eyebrow rise" style={{ ["--i" as string]: 0 }}>
            <span className="size-1.5 rounded-full bg-brand-green" />
            {t.hero.eyebrow}
          </p>

          <h1
            key={lang}
            className={`mt-6 font-display font-bold text-navy ${
              lang === "te"
                ? "text-[2.5rem] leading-[1.25] sm:text-5xl lg:text-[3.6rem]"
                : "text-[2.75rem] leading-[1.04] sm:text-6xl lg:text-[4.1rem] xl:text-[4.75rem]"
            }`}
          >
            {lines.map((line, i) => (
              <span key={i} className="block overflow-hidden pb-[0.08em]">
                <span
                  className={`rise inline-block ${
                    i === 2
                      ? "bg-gradient-to-r from-brand-green via-[#00a8a0] to-brand-blue bg-clip-text text-transparent"
                      : ""
                  }`}
                  style={{ ["--i" as string]: i + 1 }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          {/* hand-drawn swoosh under the headline */}
          <svg aria-hidden viewBox="0 0 320 24" className="mt-1 h-4 w-56 sm:w-72" fill="none">
            <path
              d="M4 18C70 6 150 2 316 10"
              stroke="#E5252A"
              strokeWidth="5"
              strokeLinecap="round"
              className="[stroke-dasharray:340] [stroke-dashoffset:340] motion-safe:animate-[draw_1.2s_0.9s_cubic-bezier(.2,.7,.1,1)_forwards] motion-reduce:[stroke-dashoffset:0]"
            />
          </svg>

          <p className="rise mt-6 max-w-xl text-lg text-muted sm:text-xl" style={{ ["--i" as string]: 4 }}>
            {t.hero.body}
          </p>

          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ ["--i" as string]: 5 }}>
            <a href="#quote" className="btn btn-primary group text-base">
              {t.hero.ctaPrimary}
              <ArrowRight aria-hidden className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            <a href="#services" className="btn btn-ghost group text-base">
              {t.hero.ctaSecondary}
              <ArrowDown aria-hidden className="size-5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>

          <ul className="rise mt-10 flex flex-wrap gap-x-6 gap-y-3" style={{ ["--i" as string]: 6 }}>
            {t.hero.chips.map((c, i) => {
              const Icon = CHIP_ICONS[i];
              return (
                <li key={c} className="flex items-center gap-2 text-sm font-semibold text-navy/80">
                  <span className="grid size-8 place-items-center rounded-full bg-white shadow-card ring-1 ring-line">
                    <Icon aria-hidden className="size-4 text-brand-blue" />
                  </span>
                  {c}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Visual */}
        <div ref={visualRef} className="relative lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.2, 0.7, 0.1, 1], delay: 0.15 }}
            className="relative overflow-hidden rounded-[2rem] bg-[radial-gradient(120%_120%_at_80%_0%,#1f37d8_0%,#1729B8_28%,#101828_78%)] p-5 shadow-[0_40px_80px_-30px_rgb(23_41_184/0.55)] ring-1 ring-white/10 sm:p-8"
          >
            {/* light sweep */}
            <div aria-hidden className="absolute -top-1/2 left-1/3 h-[150%] w-24 rotate-12 bg-white/5 blur-2xl" />
            <div className="flex items-center justify-between text-white/80">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15 backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-green opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand-green" />
                </span>
                {t.hero.cardBody}
              </span>
              <Plane aria-hidden className="size-5 text-brand-green" />
            </div>

            <div data-depth="0.15" className="relative mt-6 sm:mt-8">
              <RouteMap label={t.hero.visualLabel} variant="dark" />
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
              {[t.shipping.tabs[0].label, t.shipping.tabs[1].label, t.shipping.tabs[2].label].map((l, i) => (
                <div
                  key={l}
                  className="rounded-2xl bg-white/[0.06] px-3 py-3 text-center ring-1 ring-white/10 backdrop-blur sm:px-4"
                >
                  <div
                    className={`mx-auto mb-2 h-1 w-8 rounded-full ${
                      i === 0 ? "bg-brand-green" : i === 1 ? "bg-white" : "bg-brand-red"
                    }`}
                  />
                  <span className="text-xs font-semibold text-white sm:text-sm">{l}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Floating parcel */}
          <div data-depth="0.6" className="pointer-events-none absolute -bottom-14 -left-4 sm:-left-10 lg:-bottom-20 lg:-left-24">
            <div className="animate-float">
              <Parcel3D size={88} className="sm:hidden" />
              <Parcel3D size={116} className="hidden sm:block" />
            </div>
          </div>

          {/* Floating status card */}
          <motion.div
            data-depth="0.35"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.7 }}
            className="absolute -top-6 right-3 hidden items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-lift ring-1 ring-line backdrop-blur sm:flex lg:-right-6"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-brand-red/10">
              <Heart aria-hidden className="size-5 fill-brand-red text-brand-red" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold text-navy">{t.hero.cardTitle}</span>
              <span className="block text-xs text-muted">{t.hero.line3.replace(/\.$/, "")}</span>
            </span>
          </motion.div>
        </div>
      </div>

      <a
        href="#services"
        className="group mx-auto mt-20 hidden w-max flex-col items-center gap-2 text-xs font-semibold tracking-wide text-muted lg:flex"
      >
        {t.hero.scroll}
        <span className="flex h-9 w-5 justify-center rounded-full border-2 border-navy/20 pt-1.5">
          <span className="h-2 w-1 rounded-full bg-brand-green motion-safe:animate-bounce" />
        </span>
      </a>
    </section>
  );
}
