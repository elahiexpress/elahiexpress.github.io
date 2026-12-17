"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, RotateCcw, CircleAlert } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { waHref } from "@/data/business";
import { WhatsAppIcon } from "../ui/WhatsAppIcon";

type Values = {
  name: string;
  phone: string;
  email: string;
  service: string;
  from: string;
  to: string;
  weight: string;
  type: string;
  message: string;
};
type Field = keyof Values;
type Errors = Partial<Record<"name" | "phone" | "email" | "service" | "from" | "to" | "weight", true>>;

const EMPTY: Values = { name: "", phone: "", email: "", service: "", from: "", to: "", weight: "", type: "0", message: "" };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = true;
  const digits = v.phone.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
  if (!/^[6-9]\d{9}$/.test(digits)) e.phone = true;
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = true;
  if (!v.service) e.service = true;
  if (v.from.trim().length < 2) e.from = true;
  if (v.to.trim().length < 2) e.to = true;
  const w = Number(v.weight);
  if (!v.weight || Number.isNaN(w) || w < 0.1 || w > 500) e.weight = true;
  return e;
}

/**
 * Quote enquiry form: client-side validation only. Data is never sent
 * anywhere in Phase 1 — the submit handler is the integration point for
 * the Phase 2 enquiry API (see `onValidSubmit`).
 */
export function QuoteForm() {
  const { t } = useI18n();
  const uid = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState(false);
  const [notice, setNotice] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const id = (f: Field) => `${uid}-${f}`;
  const set = (f: Field) => (e: { target: { value: string } }) => {
    const next = { ...values, [f]: e.target.value };
    setValues(next);
    setNotice(false);
    if (touched) setErrors(validate(next));
  };

  // Phase 2: replace with a call to the enquiry API.
  const onValidSubmit = () => setNotice(true);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const errs = validate(values);
    setErrors(errs);
    const first = Object.keys(errs)[0] as Field | undefined;
    if (first) {
      setNotice(false);
      document.getElementById(id(first))?.focus();
      return;
    }
    onValidSubmit();
  };

  const onReset = () => {
    setValues(EMPTY);
    setErrors({});
    setTouched(false);
    setNotice(false);
  };

  const errorProps = (f: keyof Errors) => ({
    "aria-invalid": errors[f] ? ("true" as const) : ("false" as const),
    "aria-describedby": errors[f] ? `${id(f)}-err` : undefined,
  });
  const ErrorText = ({ f }: { f: keyof Errors }) =>
    errors[f] ? (
      <p id={`${id(f)}-err`} className="field-error">
        {t.quote.errors[f]}
      </p>
    ) : null;
  const Req = () => (
    <span className="text-brand-red" aria-hidden>
      {" "}*
    </span>
  );

  const errorCount = Object.keys(errors).length;

  // The visitor can choose to send their own details on WhatsApp; nothing is sent by this page.
  const waMessage = [
    t.quote.waIntro,
    `${t.quote.fields.name}: ${values.name.trim()}`,
    `${t.quote.fields.phone}: ${values.phone.trim()}`,
    values.email.trim() && `${t.quote.fields.email}: ${values.email.trim()}`,
    `${t.quote.fields.service}: ${t.quote.serviceOptions[Number(values.service)] ?? ""}`,
    `${t.quote.fields.from}: ${values.from.trim()}`,
    `${t.quote.fields.to}: ${values.to.trim()}`,
    `${t.quote.fields.weight}: ${values.weight}`,
    `${t.quote.fields.type}: ${t.quote.typeOptions[Number(values.type)]}`,
    values.message.trim(),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <form
      id="quote"
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      aria-labelledby="quote-title"
      className="bg-white p-6 ring-1 ring-line sm:p-10"
    >
      <p className="kicker">{t.quote.label}</p>
      <h3 id="quote-title" className="mt-4 font-display text-2xl font-semibold text-navy sm:text-3xl">
        {t.quote.title}
      </h3>
      <p className="mt-2 mb-8 text-[0.98rem] text-muted">{t.quote.body}</p>
          <AnimatePresence>
            {touched && errorCount > 0 && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 flex items-center gap-2 overflow-hidden bg-brand-red/8 px-4 py-3 text-sm font-semibold text-brand-red"
              >
                <CircleAlert aria-hidden className="size-4 shrink-0" />
                {t.quote.errorSummary}
              </motion.p>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
            <div>
              <label htmlFor={id("name")} className="field-label">
                {t.quote.fields.name}
                <Req />
              </label>
              <input id={id("name")} className="field" autoComplete="name" value={values.name} onChange={set("name")} placeholder={t.quote.placeholders.name} required {...errorProps("name")} />
              <ErrorText f="name" />
            </div>
            <div>
              <label htmlFor={id("phone")} className="field-label">
                {t.quote.fields.phone}
                <Req />
              </label>
              <input id={id("phone")} className="field" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} placeholder={t.quote.placeholders.phone} required {...errorProps("phone")} />
              <ErrorText f="phone" />
            </div>
            <div>
              <label htmlFor={id("email")} className="field-label">
                {t.quote.fields.email}
              </label>
              <input id={id("email")} className="field" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set("email")} placeholder={t.quote.placeholders.email} {...errorProps("email")} />
              <ErrorText f="email" />
            </div>
            <div>
              <label htmlFor={id("service")} className="field-label">
                {t.quote.fields.service}
                <Req />
              </label>
              <select id={id("service")} className="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23101828%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_0.25rem_center] bg-no-repeat pr-8" value={values.service} onChange={set("service")} required {...errorProps("service")}>
                {t.quote.serviceOptions.map((o, i) => (
                  <option key={o} value={i === 0 ? "" : String(i)} disabled={i === 0}>
                    {o}
                  </option>
                ))}
              </select>
              <ErrorText f="service" />
            </div>
            <div>
              <label htmlFor={id("from")} className="field-label">
                {t.quote.fields.from}
                <Req />
              </label>
              <input id={id("from")} className="field" autoComplete="postal-code" value={values.from} onChange={set("from")} placeholder={t.quote.placeholders.from} required {...errorProps("from")} />
              <ErrorText f="from" />
            </div>
            <div>
              <label htmlFor={id("to")} className="field-label">
                {t.quote.fields.to}
                <Req />
              </label>
              <input id={id("to")} className="field" value={values.to} onChange={set("to")} placeholder={t.quote.placeholders.to} required {...errorProps("to")} />
              <ErrorText f="to" />
            </div>
            <div>
              <label htmlFor={id("weight")} className="field-label">
                {t.quote.fields.weight}
                <Req />
              </label>
              <input id={id("weight")} className="field" type="number" inputMode="decimal" min={0.1} max={500} step={0.1} value={values.weight} onChange={set("weight")} placeholder={t.quote.placeholders.weight} required {...errorProps("weight")} />
              <ErrorText f="weight" />
            </div>
            <fieldset>
              <legend className="field-label">{t.quote.fields.type}</legend>
              <div className="flex flex-wrap gap-2">
                {t.quote.typeOptions.map((o, i) => {
                  const checked = values.type === String(i);
                  return (
                    <label
                      key={o}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-brand-blue ${
                        checked ? "border-navy bg-navy text-white" : "border-navy/15 bg-white text-navy hover:border-navy"
                      }`}
                    >
                      <input type="radio" name={`${uid}-type`} value={String(i)} checked={checked} onChange={set("type")} className="sr-only" />
                      {o}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="sm:col-span-2">
              <label htmlFor={id("message")} className="field-label">
                {t.quote.fields.message}
              </label>
              <textarea id={id("message")} className="field min-h-24 resize-y" value={values.message} onChange={set("message")} placeholder={t.quote.placeholders.message} rows={4} />
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="submit" className="btn btn-ink">
              {t.quote.submit}
              <ArrowRight aria-hidden className="arrow size-4" />
            </button>
            <button type="button" onClick={onReset} className="btn btn-line">
              <RotateCcw aria-hidden className="size-4" />
              {t.quote.reset}
            </button>
          </div>

          <AnimatePresence>
            {notice && (
              <motion.div
                role="status"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 border-l-2 border-brand-green bg-paper p-6"
              >
                <p className="font-display text-lg font-semibold text-navy">{t.quote.phaseTitle}</p>
                <p className="mt-1.5 text-[0.95rem] text-muted">{t.quote.phaseBody}</p>
                <a href={waHref(waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-green mt-5 !min-h-11">
                  <WhatsAppIcon className="size-4" />
                  {t.quote.sendWhatsapp}
                </a>
              </motion.div>
            )}
          </AnimatePresence>
    </form>
  );
}
