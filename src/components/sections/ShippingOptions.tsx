"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ArrowRight, Bike, Truck, Plane } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";
import { LocalScene, DomesticScene, InternationalScene } from "../visuals/ShippingScenes";

const ICONS = [Bike, Truck, Plane];

export function ShippingOptions() {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabs = t.shipping.tabs;
  const tab = tabs[active];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  const Scene = active === 0 ? LocalScene : active === 1 ? DomesticScene : InternationalScene;

  return (
    <section id="shipping" aria-labelledby="shipping-title" className="relative py-24 sm:py-28 lg:py-32">
      <div className="container-x">
        <SectionHeading id="shipping-title" eyebrow={t.shipping.eyebrow} title={t.shipping.title} body={t.shipping.body} />

        <div data-reveal className="mt-12">
          <div
            role="tablist"
            aria-label={t.shipping.tabsLabel}
            className="inline-flex w-full max-w-xl rounded-full bg-soft p-1.5 ring-1 ring-line sm:w-auto"
          >
            {tabs.map((tb, i) => {
              const Icon = ICONS[i];
              const selected = i === active;
              return (
                <button
                  key={tb.key}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  id={`ship-tab-${tb.key}`}
                  aria-selected={selected}
                  aria-controls={`ship-panel-${tb.key}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`relative flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition-colors sm:flex-none sm:px-7 sm:text-base ${
                    selected ? "text-white" : "text-navy/65 hover:text-navy"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="ship-tab-pill"
                      className="absolute inset-0 -z-0 rounded-full bg-navy shadow-lg"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon aria-hidden className={`relative size-4 ${selected ? "text-brand-green" : ""}`} />
                  <span className="relative">{tb.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`ship-panel-${tab.key}`}
            aria-labelledby={`ship-tab-${tab.key}`}
            className="mt-8 grid items-stretch gap-8 rounded-[2rem] border border-line bg-white p-5 shadow-card sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`copy-${tab.key}-${t.shipping.title}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.2, 0.7, 0.1, 1] }}
                className="flex flex-col justify-center lg:col-span-5"
              >
                <h3 className="text-3xl font-semibold text-navy sm:text-4xl">{tab.title}</h3>
                <p className="mt-4 text-lg text-muted">{tab.body}</p>
                <ul className="mt-7 space-y-3">
                  {tab.points.map((p, i) => (
                    <motion.li
                      key={p}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.12 + i * 0.07 }}
                      className="flex items-center gap-3 font-semibold text-navy"
                    >
                      <span className="grid size-7 place-items-center rounded-full bg-brand-green/15">
                        <Check aria-hidden className="size-4 text-brand-green-dark" strokeWidth={3} />
                      </span>
                      {p}
                    </motion.li>
                  ))}
                </ul>
                <a href="#quote" className="btn btn-blue mt-9 self-start">
                  {t.shipping.cta}
                  <ArrowRight aria-hidden className="size-4" />
                </a>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.div
                key={`scene-${tab.key}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.4, ease: [0.2, 0.7, 0.1, 1] }}
                className="aspect-[15/8] w-full lg:col-span-7 lg:aspect-auto lg:min-h-[340px]"
              >
                <Scene label={tab.title} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
