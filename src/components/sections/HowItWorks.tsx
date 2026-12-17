"use client";

import { useI18n } from "@/i18n/LanguageProvider";
import { StepArt } from "../visuals/IsoArt";

/** Four steps on one line, with a rule that draws across as it scrolls in. */
export function HowItWorks() {
  const { t } = useI18n();
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="py-28 sm:py-36">
      <div className="wrap">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p data-reveal className="kicker">{t.how.label}</p>
            <h2 id="how-title" data-reveal className="display mt-6">
              {t.how.title}
            </h2>
          </div>
        </div>
        <ol className="mt-16 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8">
          {t.how.steps.map((s, i) => (
            <li key={s.title} data-reveal data-reveal-delay={i * 0.08} className="relative">
              <div className="mb-6 flex h-44 items-end justify-center rounded-3xl bg-paper px-4 pt-4 lg:h-48">
                <StepArt i={i} />
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`grid size-9 place-items-center rounded-full text-sm font-semibold ${
                    i === 3 ? "bg-brand-red text-white" : "bg-navy text-white"
                  }`}
                >
                  {i + 1}
                </span>
                <span aria-hidden className="h-px flex-1 bg-line" />
              </div>
              <h3 className="mt-6 font-display text-xl font-semibold text-navy">{s.title}</h3>
              <p className="mt-2 max-w-[18rem] text-[0.98rem] leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
