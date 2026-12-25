/** Supported languages: the same as OLIVED Studio's. English is the default and the fallback. */
export const locales = ["en", "fr", "de", "es", "it", "pt", "nl", "tr", "ar", "ja", "ru", "zh-Hant", "zh-Hans", "ko"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

export const localeDir: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr", fr: "ltr", de: "ltr", es: "ltr", it: "ltr", pt: "ltr", nl: "ltr", tr: "ltr", ar: "rtl", ja: "ltr", ru: "ltr", "zh-Hant": "ltr", "zh-Hans": "ltr", ko: "ltr",
};

/** Each language is shown in its own name in the switcher. */
export const localeLabel: Record<Locale, { short: string; name: string }> = {
  en: { short: "EN", name: "English" },
  fr: { short: "FR", name: "Français" },
  de: { short: "DE", name: "Deutsch" },
  es: { short: "ES", name: "Español" },
  it: { short: "IT", name: "Italiano" },
  pt: { short: "PT", name: "Português" },
  nl: { short: "NL", name: "Nederlands" },
  tr: { short: "TR", name: "Türkçe" },
  ar: { short: "ع", name: "العربية" },
  ja: { short: "日本", name: "日本語" },
  ru: { short: "RU", name: "Русский" },
  "zh-Hant": { short: "繁中", name: "繁體中文" },
  "zh-Hans": { short: "简中", name: "简体中文" },
  ko: { short: "한국", name: "한국어" },
};

/** The Intl locale of each language, for numbers and dates (Arabic keeps Western digits, like the text). */
export const intlLocale: Record<Locale, string> = {
  en: "en-US", fr: "fr-FR", de: "de-DE", es: "es-ES", it: "it-IT", pt: "pt-PT", nl: "nl-NL", tr: "tr-TR", ar: "ar-u-nu-latn", ja: "ja-JP", ru: "ru-RU", "zh-Hant": "zh-TW", "zh-Hans": "zh-CN", ko: "ko-KR",
};

/** A browser language tag ("de-CH", "zh-TW", "zh-Hant-HK") to a site language, or null. */
export function matchLocale(tag: string): Locale | null {
  const lower = tag.trim().toLowerCase();
  if (lower.startsWith("zh")) return /hant|-tw|-hk|-mo/.test(lower) ? "zh-Hant" : "zh-Hans";
  const primary = lower.split("-")[0] ?? "";
  return isLocale(primary) ? primary : null;
}

/** Cookie remembering the visitor's language choice; read by src/proxy.ts. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

/** "/maison" + "fr" -> "/fr/maison". Keeps #hash and ?query. */
export function localizeHref(locale: Locale, href: string): string {
  if (!href.startsWith("/")) return href;
  return href === "/" ? `/${locale}` : `/${locale}${href}`;
}

/** "/fr/maison" -> "/maison"; "/fr" -> "/". */
export function stripLocale(pathname: string): string {
  const parts = pathname.split("/");
  if (parts[1] && isLocale(parts[1])) {
    const rest = "/" + parts.slice(2).join("/");
    return rest === "/" ? "/" : rest.replace(/\/$/, "");
  }
  return pathname;
}

/** Canonical URL plus hreflang links to the same page in every language (for search engines). */
export function alternates(locale: Locale, path: string) {
  return {
    canonical: localizeHref(locale, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, localizeHref(l, path)])),
      "x-default": localizeHref(defaultLocale, path),
    },
  };
}
