"use client";

import { useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, Info, PackageCheck, Truck, Navigation, Heart, ScanLine } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { SectionHeading } from "../ui/SectionHeading";

const STAGE_ICONS = [PackageCheck, Truck, Navigation, Heart];
const PATTERN = /^[A-Za-z0-9-]{6,30}$/;

/**
 * Visual tracking interface only. No API is called and no shipment data is
 * shown; a valid entry reveals a clear "Phase 2" notice.
 */
export function Tracking() {
  const { t } = useI18n();
  const [value, setValue] = useState("");
  const [error, setError] = useState<"" | "empty" | "format">("");
  const [notice, setNotice] = useState(false);
  const inputId = useId();
  const errId = `${inputId}-err`;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (!v) {
      setError("empty");
      setNotice(false);
      return;
    }
    if (!PATTERN.test(v)) {
      setError("format");
      setNotice(false);
      return;
    }
    setError("");
    setNotice(true);
  };

  return (
    <section id="tracking" aria-labelledby="tracking-title" className="relative bg-soft py-24 sm:py-28 lg:py-32">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading id="tracking-title" eyebrow={t.tracking.eyebrow} title={t.tracking.title} body={t.tracking.body} />

          <form data-reveal noValidate onSubmit={onSubmit} className="mt-9" aria-describedby={error ? errId : undefined}>
            <label htmlFor={inputId} className="field-label">
              {t.tracking.inputLabel}
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <ScanLine aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-navy/35" />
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
                  inputMode="text"
                  aria-invalid={error ? "true" : "false"}
                  aria-describedby={error ? errId : undefined}
                  className="field !rounded-full !py-3.5 !pl-12 font-semibold tracking-wide uppercase placeholder:font-normal placeholder:tracking-normal placeholder:normal-case"
                />
              </div>
              <button type="submit" className="btn btn-blue">
                <Search aria-hidden className="size-4" />
                {t.tracking.button}
              </button>
            </div>
            <p id={errId} role="alert" className="field-error min-h-[1.5rem]">
              {error === "empty" ? t.tracking.errorEmpty : error === "format" ? t.tracking.errorFormat : ""}
            </p>
          </form>

          <AnimatePresence>
            {notice && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 12, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: 8, height: 0 }}
                transition={{ duration: 0.35 }}
                className="overflow-hidden"
              >
                <div className="mt-2 flex gap-4 rounded-2xl border border-brand-blue/20 bg-white p-5 shadow-card">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-blue/10">
                    <Info aria-hidden className="size-5 text-brand-blue" />
                  </span>
                  <div>
                    <p className="font-semibold text-navy">{t.tracking.phaseTitle}</p>
                    <p className="mt-1 text-sm text-muted">{t.tracking.phaseBody}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Visual preview of the tracking screen: empty states only, no data */}
        <div data-reveal className="lg:col-span-7">
          <figure className="relative rounded-[2rem] bg-white p-6 shadow-lift ring-1 ring-line sm:p-10">
            <figcaption className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-red/10 px-3 py-1 text-xs font-bold text-brand-red">
                <span className="size-1.5 rounded-full bg-brand-red" />
                {t.tracking.previewLabel}
              </span>
              <span className="text-xs font-semibold text-muted">Phase 2</span>
            </figcaption>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[0, 1].map((k) => (
                <div key={k} className="rounded-2xl bg-soft p-4">
                  <div className="h-2.5 w-16 rounded-full bg-navy/10" />
                  <div className="mt-3 h-4 w-32 rounded-full bg-navy/15" />
                </div>
              ))}
            </div>

            <ol className="relative mt-10 grid grid-cols-4 gap-2">
              <span aria-hidden className="absolute top-6 right-[12.5%] left-[12.5%] h-1 rounded-full bg-navy/8" />
              {t.tracking.previewStages.map((s, i) => {
                const Icon = STAGE_ICONS[i];
                return (
                  <li key={s} className="relative flex flex-col items-center text-center">
                    <span className="relative grid size-12 place-items-center rounded-full border-2 border-dashed border-navy/15 bg-white">
                      <Icon aria-hidden className="size-5 text-navy/30" />
                    </span>
                    <span className="mt-3 text-xs font-semibold text-navy/50 sm:text-sm">{s}</span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-10 rounded-2xl border border-dashed border-navy/15 p-6 text-center">
              <p className="text-sm font-semibold text-navy/45">{t.tracking.previewEmpty}</p>
              <div className="mx-auto mt-4 flex max-w-sm flex-col gap-2">
                <div className="h-2.5 rounded-full bg-navy/8" />
                <div className="mx-auto h-2.5 w-2/3 rounded-full bg-navy/8" />
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
