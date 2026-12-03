"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { STUDIO_LANG_COOKIE, STUDIO_LANGUAGES, STUDIO_LOCALES, type StudioLocale } from "@/lib/studio/i18n/config";

/** Lower case and without accents, so "francais" finds Français and "osterreich" finds Österreich. */
const simplify = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

const HAYSTACK: Record<StudioLocale, string> = Object.fromEntries(
  STUDIO_LOCALES.map((code) => {
    const lang = STUDIO_LANGUAGES[code];
    return [code, simplify([code, lang.native, ...Object.values(lang.names), ...lang.countries].join(" | "))];
  }),
) as Record<StudioLocale, string>;

/** Keeps the choice for a year, for every Studio page (the server reads it). */
function saveLanguage(code: StudioLocale) {
  document.cookie = `${STUDIO_LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * The Studio's language menu: a button with the current language, and a searchable list of every
 * Studio language (by its own name, its name in the current language, or a country). The choice is
 * saved in a cookie for a year, then the page reloads in the new language.
 */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, m } = useStudioI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [saving, setSaving] = useState<StudioLocale | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  const found = useMemo(() => {
    const q = simplify(query);
    return STUDIO_LOCALES.filter((code) => !q || HAYSTACK[code].includes(q));
  }, [query]);
  const activeIndex = Math.min(active, Math.max(0, found.length - 1));

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  function toggle() {
    setQuery("");
    setActive(Math.max(0, STUDIO_LOCALES.indexOf(locale)));
    setOpen((v) => !v);
  }

  function choose(code: StudioLocale) {
    if (code === locale) {
      setOpen(false);
      button.current?.focus();
      return;
    }
    setSaving(code);
    saveLanguage(code);
    // A fresh page: every part of the Studio, server and browser, comes back in the new language.
    window.location.reload();
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!found.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + found.length) % found.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (found[activeIndex]) choose(found[activeIndex]);
    }
  }

  const current = STUDIO_LANGUAGES[locale];
  return (
    <div className="studio-lang" ref={box}>
      <button ref={button} type="button" className="studio-lang-button" onClick={toggle} aria-expanded={open} aria-haspopup="dialog"
        title={m.lang.title} aria-label={`${m.lang.button}: ${current.native}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.6 9h16.8M3.6 15h16.8M12 3c-2.4 2.5-3.6 5.5-3.6 9s1.2 6.5 3.6 9c2.4-2.5 3.6-5.5 3.6-9S14.4 5.5 12 3z" />
        </svg>
        <span className={compact ? "studio-lang-code" : "studio-lang-name"}>{compact ? locale.split("-")[0].toUpperCase() : current.native}</span>
      </button>
      {open && (
        <div className="studio-lang-panel" role="dialog" aria-label={m.lang.title} onKeyDown={onKey}>
          <p className="studio-lang-title">{m.lang.title}</p>
          <label className="studio-lang-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" /></svg>
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              placeholder={m.lang.search}
              aria-label={m.lang.search}
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={found[activeIndex] ? `${listId}-${found[activeIndex]}` : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <ul id={listId} className="studio-lang-list" role="listbox" aria-label={m.lang.button}>
            {found.length === 0 && <li className="studio-lang-none">{m.lang.none}</li>}
            {found.map((code, index) => {
              const lang = STUDIO_LANGUAGES[code];
              const here = lang.names[locale];
              return (
                <li key={code} id={`${listId}-${code}`} role="option" aria-selected={code === locale} data-active={index === activeIndex}
                  onPointerEnter={() => setActive(index)} onClick={() => choose(code)}>
                  <span className="studio-lang-option">
                    <strong lang={code} dir={lang.dir}>{lang.native}</strong>
                    {here !== lang.native && <span>{here}</span>}
                  </span>
                  {saving === code ? <span className="studio-spinner" aria-hidden="true" />
                    : code === locale ? <span className="studio-lang-current">✓ {m.lang.current}</span> : null}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
