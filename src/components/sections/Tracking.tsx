"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Phone } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { telHref, waHref } from "@/data/business";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";
import { TrackArt } from "../visuals/IsoArt";

const PATTERN = /^[A-Za-z0-9-]{6,30}$/;

/**
 * Tracking interface only. No API is called and no shipment data is shown;
 * a valid entry explains that online tracking is coming and offers call or
 * WhatsApp instead. Phase 2: replace `onValid` with the tracking API call.
 */
export function Tracking() {
  const { t } = useI18n();
  const [value, setValue] = useState("");
  const [error, setError] = useState<"" | "empty" | "format">("");
  const [notice, setNotice] = useState(false);
  const inputId = useId();
  const errId = `${inputId}-err`;

  const onValid = () => setNotice(true);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) return (setError("empty"), setNotice(false));
    if (!PATTERN.test(v)) return (setError("format"), setNotice(false));
    setError("");
    onValid();
  };

  return (
    <section id="tracking" aria-labelledby="tracking-title" className="border-t border-line py-28 sm:py-36">
      <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p data-reveal className="kicker">{t.tracking.label}</p>
          <h2 id="tracking-title" data-reveal className="display mt-6">
            {t.tracking.title}
          </h2>
          <p data-reveal className="lede mt-6 max-w-sm">{t.tracking.body}</p>
          <div data-reveal className="mt-10 max-w-[420px]">
            <TrackArt />
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-14">
          <form data-reveal noValidate onSubmit={onSubmit}>
            <label htmlFor={inputId} className="field-label">
              {t.tracking.inputLabel}
            </label>
            <div className="flex items-end gap-4 border-b-2 border-navy focus-within:border-brand-blue">
              <input
                id={inputId}
                name="tracking"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError("");
                }}
                placeholder={t.tracking.placeholder}
                autoComplete="off"
                aria-invalid={error ? "true" : "false"}
                aria-describedby={error ? errId : undefined}
                className="min-w-0 flex-1 bg-transparent py-4 font-display text-2xl font-semibold tracking-wide text-navy uppercase outline-none placeholder:text-lg placeholder:font-normal placeholder:tracking-normal placeholder:text-navy/30 placeholder:normal-case sm:text-3xl"
              />
              <button type="submit" className="btn btn-ink mb-3 !min-h-11 !px-5">
                {t.tracking.button}
                <ArrowRight aria-hidden className="arrow size-4" />
              </button>
            </div>
            <p id={errId} role="alert" className="field-error min-h-[1.5rem]">
              {error === "empty" ? t.tracking.errorEmpty : error === "format" ? t.tracking.errorFormat : ""}
            </p>
          </form>

          <div role="status" aria-live="polite">
            <AnimatePresence>
              {notice && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-4 border-l-2 border-brand-blue bg-paper p-6"
                >
                  <p className="font-display text-lg font-semibold text-navy">{t.tracking.phaseTitle}</p>
                  <p className="mt-2 text-[0.98rem] leading-relaxed text-muted">{t.tracking.phaseBody}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a href={telHref} className="btn btn-line !min-h-11">
                      <Phone aria-hidden className="size-4" />
                      {t.nav.call}
                    </a>
                    <a
                      href={waHref(`${t.wa.hello} Tracking number: ${value.trim().toUpperCase()}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-green !min-h-11"
                    >
                      <WhatsAppIcon className="size-4" />
                      {t.nav.whatsapp}
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* The stages a shipment will show once tracking is connected (no data). */}
          <ol aria-label={t.tracking.previewLabel} className="mt-10 grid grid-cols-4 gap-3">
            {t.tracking.previewStages.map((s) => (
              <li key={s}>
                <span aria-hidden className="block h-1 rounded-full bg-navy/10" />
                <span className="mt-2 block text-xs font-medium text-navy/45">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
