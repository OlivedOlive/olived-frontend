import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { isLocale, type Locale } from "./config";
import type { Dictionary } from "./dictionaries/en";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en").then((m) => m.default),
  fr: () => import("./dictionaries/fr").then((m) => m.default),
  de: () => import("./dictionaries/de").then((m) => m.default),
  es: () => import("./dictionaries/es").then((m) => m.default),
  it: () => import("./dictionaries/it").then((m) => m.default),
  pt: () => import("./dictionaries/pt").then((m) => m.default),
  nl: () => import("./dictionaries/nl").then((m) => m.default),
  tr: () => import("./dictionaries/tr").then((m) => m.default),
  ar: () => import("./dictionaries/ar").then((m) => m.default),
  ja: () => import("./dictionaries/ja").then((m) => m.default),
  ru: () => import("./dictionaries/ru").then((m) => m.default),
  "zh-Hant": () => import("./dictionaries/zh-Hant").then((m) => m.default),
  "zh-Hans": () => import("./dictionaries/zh-Hans").then((m) => m.default),
  ko: () => import("./dictionaries/ko").then((m) => m.default),
};

/** The words of a language that is already known, for the Studio, which has no language in its address. */
export const loadDictionary = (locale: Locale): Promise<Dictionary> => dictionaries[locale]();

/** The current language, read from the [lang] URL segment. Unknown languages 404. */
export async function getLocale(): Promise<Locale> {
  // Undefined outside app/[lang] (the studio has its own root layout without a language).
  const value = await lang();
  if (!value || !isLocale(value)) notFound();
  return value;
}

export async function getDictionary(): Promise<{
  locale: Locale;
  t: Dictionary;
}> {
  const locale = await getLocale();
  return { locale, t: await dictionaries[locale]() };
}
