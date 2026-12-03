/**
 * The languages of OLIVED Studio: one for each language our markets ask for on the label
 * (olived-backend markets/templates.ts). The choice is kept in a cookie; without one, the
 * browser's Accept-Language decides, then English.
 */

export const STUDIO_LOCALES = ["en", "fr", "de", "ar", "ja", "ru", "zh-Hant", "ko"] as const;
export type StudioLocale = (typeof STUDIO_LOCALES)[number];
export const DEFAULT_STUDIO_LOCALE: StudioLocale = "en";

/** Read by the server on every Studio page; written by the language switcher. */
export const STUDIO_LANG_COOKIE = "olived_studio_lang";

export type StudioLanguage = {
  code: StudioLocale;
  /** The name in the language itself, as the switcher shows it. */
  native: string;
  dir: "ltr" | "rtl";
  /** The language's name in each Studio language, so "allemand" or "ドイツ語" finds Deutsch. */
  names: Record<StudioLocale, string>;
  /** Countries where it is the language people expect, for the search ("Japan", "Taiwan", "Qatar"…). */
  countries: string[];
};

export const STUDIO_LANGUAGES: Record<StudioLocale, StudioLanguage> = {
  en: {
    code: "en", native: "English", dir: "ltr",
    names: { en: "English", fr: "Anglais", de: "Englisch", ar: "الإنجليزية", ja: "英語", ru: "Английский", "zh-Hant": "英文", ko: "영어" },
    countries: ["United Kingdom", "UK", "Great Britain", "United States", "USA", "America", "Canada", "Ireland", "Australia", "New Zealand", "Singapore", "India"],
  },
  fr: {
    code: "fr", native: "Français", dir: "ltr",
    names: { en: "French", fr: "Français", de: "Französisch", ar: "الفرنسية", ja: "フランス語", ru: "Французский", "zh-Hant": "法文", ko: "프랑스어" },
    countries: ["France", "Canada", "Québec", "Belgique", "Belgium", "Suisse", "Switzerland", "Luxembourg", "Monaco", "Tunisie", "Maroc", "Algérie", "Sénégal", "Côte d’Ivoire"],
  },
  de: {
    code: "de", native: "Deutsch", dir: "ltr",
    names: { en: "German", fr: "Allemand", de: "Deutsch", ar: "الألمانية", ja: "ドイツ語", ru: "Немецкий", "zh-Hant": "德文", ko: "독일어" },
    countries: ["Germany", "Deutschland", "Austria", "Österreich", "Switzerland", "Schweiz", "Liechtenstein", "Luxembourg"],
  },
  ar: {
    code: "ar", native: "العربية", dir: "rtl",
    names: { en: "Arabic", fr: "Arabe", de: "Arabisch", ar: "العربية", ja: "アラビア語", ru: "Арабский", "zh-Hant": "阿拉伯文", ko: "아랍어" },
    countries: [
      "Saudi Arabia", "السعودية", "United Arab Emirates", "UAE", "Emirates", "الإمارات", "Qatar", "قطر", "Kuwait", "الكويت",
      "Bahrain", "البحرين", "Oman", "عمان", "Gulf", "الخليج", "Jordan", "Lebanon", "Egypt", "Tunisia", "تونس", "Morocco", "Algeria", "Libya", "Iraq",
    ],
  },
  ja: {
    code: "ja", native: "日本語", dir: "ltr",
    names: { en: "Japanese", fr: "Japonais", de: "Japanisch", ar: "اليابانية", ja: "日本語", ru: "Японский", "zh-Hant": "日文", ko: "일본어" },
    countries: ["Japan", "日本", "Nihon", "Nippon"],
  },
  ru: {
    code: "ru", native: "Русский", dir: "ltr",
    names: { en: "Russian", fr: "Russe", de: "Russisch", ar: "الروسية", ja: "ロシア語", ru: "Русский", "zh-Hant": "俄文", ko: "러시아어" },
    countries: ["Russia", "Россия", "Belarus", "Беларусь", "Kazakhstan", "Казахстан", "Kyrgyzstan", "Armenia", "Uzbekistan"],
  },
  "zh-Hant": {
    code: "zh-Hant", native: "繁體中文", dir: "ltr",
    names: { en: "Chinese (Traditional)", fr: "Chinois traditionnel", de: "Chinesisch (traditionell)", ar: "الصينية التقليدية", ja: "中国語（繁体字）", ru: "Китайский (традиционный)", "zh-Hant": "繁體中文", ko: "중국어(번체)" },
    countries: ["Taiwan", "台灣", "臺灣", "Hong Kong", "香港", "Macau", "Macao", "澳門", "China", "中國", "中文", "Chinese", "Mandarin", "Cantonese"],
  },
  ko: {
    code: "ko", native: "한국어", dir: "ltr",
    names: { en: "Korean", fr: "Coréen", de: "Koreanisch", ar: "الكورية", ja: "韓国語", ru: "Корейский", "zh-Hant": "韓文", ko: "한국어" },
    countries: ["South Korea", "Korea", "대한민국", "한국", "Hangul"],
  },
};

export const isStudioLocale = (value: unknown): value is StudioLocale =>
  typeof value === "string" && (STUDIO_LOCALES as readonly string[]).includes(value);

/** A language tag from the browser ("zh-TW", "fr-CA", "pt") to a Studio language, if there is one. */
export function studioLocaleOf(tag: string): StudioLocale | null {
  const lower = tag.trim().toLowerCase();
  if (!lower || lower === "*") return null;
  // Every Chinese reader is better served by Chinese than English; the Studio has Traditional Chinese.
  if (lower === "zh" || lower.startsWith("zh-")) return "zh-Hant";
  const base = lower.split("-")[0];
  return isStudioLocale(base) ? base : null;
}

/** The best Studio language for an Accept-Language header, by the browser's own order of preference. */
export function matchStudioLocale(acceptLanguage: string | null | undefined): StudioLocale {
  const ranked = (acceptLanguage ?? "")
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { tag, q: q ? Number(q.slice(2)) || 0 : 1, index };
    })
    .filter((entry) => entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { tag } of ranked) {
    const locale = studioLocaleOf(tag);
    if (locale) return locale;
  }
  return DEFAULT_STUDIO_LOCALE;
}
