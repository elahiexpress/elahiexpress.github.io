"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { useI18n } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/dictionary";

const OPTIONS: { value: Lang; label: string; full: string }[] = [
  { value: "en", label: "EN", full: "English" },
  { value: "te", label: "తెలుగు", full: "తెలుగు (Telugu)" },
];

export function LanguageSwitcher({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const { lang, setLang, t } = useI18n();
  const dark = tone === "dark";
  const uid = useId();
  return (
    <div
      role="radiogroup"
      aria-label={t.nav.language}
      className={`relative flex items-center rounded-full p-1 ${
        dark ? "bg-white/10 ring-1 ring-white/15" : "bg-soft ring-1 ring-navy/8"
      } ${className}`}
    >
      {OPTIONS.map((o) => {
        const selected = lang === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={o.full}
            lang={o.value}
            onClick={() => setLang(o.value)}
            className={`relative z-10 rounded-full px-3 py-1.5 text-[0.8rem] font-bold transition-colors ${
              selected ? (dark ? "text-navy" : "text-white") : dark ? "text-white/70 hover:text-white" : "text-navy/60 hover:text-navy"
            }`}
          >
            {selected && (
              <motion.span
                layoutId={`lang-pill-${uid}`}
                className={`absolute inset-0 -z-10 rounded-full ${dark ? "bg-brand-green" : "bg-brand-blue"}`}
                transition={{ type: "spring", stiffness: 500, damping: 36 }}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
