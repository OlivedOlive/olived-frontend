"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";
import { localizeHref, LOCALE_COOKIE, localeLabel, locales, stripLocale, type Locale } from "@/i18n/config";

/** Remembers the visitor's language for future visits to "/" (read by src/proxy.ts). */
function saveLocale(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * Links to the same page in each language and remembers the choice for future visits. The page
 * comes back with its address complete (product, category, section) and the quote form as filled in.
 * In the header it is a small menu (the current language, then the list on click);
 * in the mobile menu every language is listed by its own name.
 */
export function LanguageSwitch({
  locale,
  label,
  variant = "header",
  onNavigate,
}: {
  locale: Locale;
  label: string;
  variant?: "header" | "menu";
  onNavigate?: () => void;
}) {
  const path = stripLocale(usePathname());
  const menu = useRef<HTMLDetailsElement>(null);
  const router = useRouter();
  const change = (l: Locale, e: MouseEvent<HTMLAnchorElement>) => {
    saveLocale(l);
    // A new tab or window opens the plain link.
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      router.push(`${localizeHref(l, path)}${window.location.search}${window.location.hash}`);
    }
    if (menu.current) menu.current.open = false;
    onNavigate?.();
  };

  // The header menu closes on a click outside it or on Escape.
  useEffect(() => {
    if (variant !== "header") return;
    const close = (event: Event) => {
      const details = menu.current;
      if (!details?.open) return;
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !details.contains(event.target as Node)) {
        details.open = false;
        if (event instanceof KeyboardEvent) details.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [variant]);

  const links = locales.map((l) => (
    <li key={l} className="lang-item">
      {l === locale ? (
        <span className="lang-current" aria-current="true" lang={l}>
          {localeLabel[l].name}
        </span>
      ) : (
        <Link href={localizeHref(l, path)} hrefLang={l} lang={l} className="lang-link" onClick={(e) => change(l, e)}>
          {localeLabel[l].name}
        </Link>
      )}
    </li>
  ));

  if (variant === "menu") {
    return (
      <nav className="lang-switch lang-switch-menu" aria-label={label}>
        <ul className="lang-list">{links}</ul>
      </nav>
    );
  }

  return (
    <nav className="lang-switch" aria-label={label}>
      <details ref={menu} className="lang-menu">
        <summary className="lang-summary" title={label}>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
          </svg>
          <span lang={locale}>{localeLabel[locale].short}</span>
          <span className="sr-only">{label}</span>
        </summary>
        <ul className="lang-list lang-dropdown">{links}</ul>
      </details>
    </nav>
  );
}
