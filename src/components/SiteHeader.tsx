"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, ArrowRight, Phone } from "lucide-react";
import { useI18n } from "@/i18n/LanguageProvider";
import { BUSINESS, telHref, waHref } from "@/data/business";
import { Logo } from "./ui/Logo";
import { LanguageSwitcher } from "./ui/LanguageSwitcher";
import { WhatsAppIcon } from "./ui/WhatsAppIcon";

const LINKS = [
  { href: "#services", key: "services" },
  { href: "#packaging", key: "packaging" },
  { href: "#international", key: "international" },
  { href: "#tracking", key: "track" },
  { href: "#contact", key: "contact" },
] as const;

export function SiteHeader() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Underline the nav item for the section in view; nothing while the hero shows.
  useEffect(() => {
    const ids = ["top", ...LINKS.map((l) => l.href.slice(1))];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id === "top" ? "" : `#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Mobile menu: lock scroll, close on Escape, keep focus inside.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>("a,button");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    const id = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus(), 60);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(id);
    };
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        scrolled || open ? "bg-white/90 shadow-[0_1px_0_rgb(16_24_40/0.08)] backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div
        className={`wrap flex items-center justify-between gap-6 transition-[height] duration-500 ${
          scrolled ? "h-16 lg:h-[4.5rem]" : "h-[4.5rem] lg:h-24"
        }`}
      >
        <a href="#top" aria-label={t.nav.homeLabel} className="shrink-0 py-2">
          <Logo
            className={`w-auto transition-[height] duration-500 ${scrolled ? "h-8 lg:h-10" : "h-9 lg:h-12"}`}
            priority
          />
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  aria-current={active === l.href ? "true" : undefined}
                  className={`relative py-2 text-[0.9rem] font-medium transition-colors ${
                    active === l.href ? "text-navy" : "text-navy/60 hover:text-navy"
                  }`}
                >
                  {t.nav[l.key]}
                  {active === l.href && (
                    <motion.span
                      layoutId="nav-line"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-navy"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                    />
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={telHref}
            className="hidden items-center gap-2 text-[0.88rem] font-semibold whitespace-nowrap text-navy xl:inline-flex"
          >
            <Phone aria-hidden className="size-4 text-brand-green-dark" />
            <span className="link-u">{BUSINESS.phoneDisplay}</span>
          </a>
          <LanguageSwitcher className="hidden sm:flex" />
          <a href="#quote" className="btn btn-ink hidden !min-h-11 !px-5 md:inline-flex">
            {t.nav.sendParcel}
            <ArrowRight aria-hidden className="arrow size-4" />
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full text-navy ring-1 ring-navy/12 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.openMenu}
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-full flex h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto bg-white lg:hidden"
          >
            <nav aria-label="Mobile" className="wrap flex flex-1 flex-col py-6">
              <ul>
                {LINKS.map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 * i + 0.1, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="block border-b border-line py-4 font-display text-3xl font-semibold tracking-tight text-navy"
                    >
                      {t.nav[l.key]}
                    </a>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3 pt-10">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold text-muted">{t.nav.language}</span>
                  <LanguageSwitcher />
                </div>
                <a href={telHref} className="btn btn-line w-full">
                  <Phone aria-hidden className="size-4" />
                  {BUSINESS.phoneDisplay}
                </a>
                <a href={waHref(t.wa.hello)} target="_blank" rel="noopener noreferrer" className="btn btn-green w-full">
                  <WhatsAppIcon className="size-4" />
                  {t.nav.whatsapp}
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
