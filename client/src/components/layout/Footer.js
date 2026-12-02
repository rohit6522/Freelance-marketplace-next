"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Modal from "@/components/ui/Modal";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useCurrency } from "@/contexts/CurrencyContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { FOOTER_COLUMNS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const SOCIAL_LINKS = [
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    path: "M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8h4V24h-4V8zm7.5 0h3.8v2.2h.05c.53-1 1.83-2.2 3.77-2.2 4.03 0 4.78 2.65 4.78 6.1V24h-4v-8.4c0-2-.04-4.58-2.8-4.58-2.8 0-3.23 2.18-3.23 4.44V24h-4V8z",
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    path: "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85 0 3.2-.01 3.58-.07 4.85-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07-3.2 0-3.58-.01-4.85-.07-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85 0-3.2.01-3.58.07-4.85.15-3.23 1.66-4.77 4.92-4.92 1.27-.06 1.65-.07 4.85-.07M12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.63-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84A6.16 6.16 0 1018.16 12 6.16 6.16 0 0012 5.84zM12 16a4 4 0 110-8 4 4 0 010 8zm6.41-11.85a1.44 1.44 0 101.44 1.44 1.44 1.44 0 00-1.44-1.44z",
  },
  {
    name: "X",
    href: "https://x.com",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    name: "GitHub",
    href: "https://github.com/rohit6522/Freelance-marketplace-next",
    path: "M12 .3a12 12 0 00-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2 0-.4-.5-1.6.2-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 016 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.2 2.8.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0012 .3z",
  },
];

function FooterColumn({ title, links }) {
  return (
    <div>
      <h4 className="font-label-md text-label-md uppercase tracking-wider text-on-surface mb-space-md">{title}</h4>
      <ul className="space-y-space-xs font-body-sm text-body-sm text-on-surface-variant">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="hover:text-primary transition-colors">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer({ categories = [] }) {
  const year = new Date().getFullYear();
  const { currency, currencies, setCurrency } = useCurrency();
  const { language, languageInfo, languages, setLanguage, t } = useLanguage();
  const [langModal, setLangModal] = useState(false);

  const categoryLinks = categories.slice(0, 4).map((c) => ({
    label: c.name,
    href: `/explore?category=${c.slug}`,
  }));

  return (
    <footer className="w-full bg-surface-container-lowest border-t border-outline-variant mt-space-xl">
      <div className="max-w-7xl mx-auto px-margin-sm lg:px-margin py-space-xl">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-space-lg mb-space-xl">
          <FooterColumn title="Categories" links={categoryLinks} />
          {FOOTER_COLUMNS.map((column) => (
            <FooterColumn key={column.title} title={column.title} links={column.links} />
          ))}
        </div>

        <div className="border-t border-outline-variant pt-space-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md">
          <div className="flex flex-wrap items-center gap-space-sm">
            <span className="font-headline-sm text-headline-sm text-primary font-bold uppercase">GigCraft</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              © {year} GigCraft Marketplace Inc. All rights reserved.
            </span>
            <span className="font-code-sm text-code-sm text-on-surface-variant hidden xl:inline">
              · {t("baseCurrencyNote")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm">
            {/* Social Links */}
            <div className="flex items-center gap-space-xs mr-space-xs">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GigCraft on ${s.name}`}
                  className="w-8 h-8 border border-outline-variant bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-on-surface transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>

            {/* Language Modal Trigger */}
            <button
              type="button"
              onClick={() => setLangModal(true)}
              className="px-space-sm py-1.5 border border-outline-variant bg-surface-container-low hover:border-on-surface font-label-sm text-label-sm uppercase text-on-surface inline-flex items-center gap-1.5 transition-colors"
            >
              <Icon name="language" className="text-body-sm text-primary" />
              <span>{languageInfo.label}</span>
            </button>

            {/* Live Currency Switcher */}
            <div className="inline-flex items-center border border-outline-variant bg-surface-container-low px-2 py-1">
              <label htmlFor="footer-currency" className="sr-only">
                Display Currency
              </label>
              <Icon name="currency_exchange" className="text-body-sm text-primary mr-1.5" />
              <select
                id="footer-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Select display currency"
                className="bg-transparent font-code-sm text-code-sm text-on-surface font-bold focus:outline-none cursor-pointer"
              >
                {currencies.map((c) => (
                  <option key={c.code} value={c.code} className="bg-surface-container-lowest text-on-surface">
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Language Selector Modal */}
      <Modal open={langModal} onClose={() => setLangModal(false)} labelledBy="lang-modal-title" className="max-w-sm p-space-lg">
        <div className="flex items-start justify-between gap-space-sm mb-space-md">
          <div>
            <span className="font-code-sm text-code-sm uppercase text-primary font-bold block">LOCALIZATION</span>
            <h3 id="lang-modal-title" className="font-headline-sm text-headline-sm uppercase text-on-surface">
              Choose Language
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setLangModal(false)}
            aria-label="Close language modal"
            className="p-1 text-on-surface-variant hover:text-on-surface"
          >
            <Icon name="close" className="text-body-lg" />
          </button>
        </div>

        <div className="space-y-space-xs">
          {languages.map((item) => {
            const active = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setLanguage(item.code);
                  setLangModal(false);
                }}
                className={cn(
                  "w-full p-space-sm border text-left flex items-center justify-between transition-colors",
                  active
                    ? "border-primary bg-surface-container-low text-on-surface font-bold"
                    : "border-outline-variant hover:border-on-surface text-on-surface-variant"
                )}
              >
                <span>
                  <span className="font-label-md text-label-md block">{item.label}</span>
                  <span className="font-code-sm text-code-sm text-on-surface-variant">{item.native}</span>
                </span>
                {active && <Icon name="check" className="text-primary text-base" />}
              </button>
            );
          })}
        </div>
      </Modal>
    </footer>
  );
}
