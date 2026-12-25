/**
 * The languages of OLIVED Studio: one for each language our markets ask for on the label
 * (olived-backend markets/templates.ts). The choice is kept in a cookie; without one, the
 * browser's Accept-Language decides, then English.
 */

export const STUDIO_LOCALES = ["en", "fr", "de", "es", "it", "pt", "nl", "tr", "ar", "ja", "ru", "zh-Hant", "zh-Hans", "ko"] as const;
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
    names: { en: "English", fr: "Anglais", de: "Englisch", ar: "الإنجليزية", ja: "英語", ru: "Английский", "zh-Hant": "英文", "zh-Hans": "英文", ko: "영어", es: "Inglés", it: "Inglese", pt: "Inglês", nl: "Engels", tr: "İngilizce" },
    countries: ["United Kingdom", "UK", "Great Britain", "United States", "USA", "America", "Canada", "Ireland", "Australia", "New Zealand", "Singapore", "India"],
  },
  fr: {
    code: "fr", native: "Français", dir: "ltr",
    names: { en: "French", fr: "Français", de: "Französisch", ar: "الفرنسية", ja: "フランス語", ru: "Французский", "zh-Hant": "法文", "zh-Hans": "法文", ko: "프랑스어", es: "Francés", it: "Francese", pt: "Francês", nl: "Frans", tr: "Fransızca" },
    countries: ["France", "Canada", "Québec", "Belgique", "Belgium", "Suisse", "Switzerland", "Luxembourg", "Monaco", "Tunisie", "Maroc", "Algérie", "Sénégal", "Côte d’Ivoire"],
  },
  de: {
    code: "de", native: "Deutsch", dir: "ltr",
    names: { en: "German", fr: "Allemand", de: "Deutsch", ar: "الألمانية", ja: "ドイツ語", ru: "Немецкий", "zh-Hant": "德文", "zh-Hans": "德文", ko: "독일어", es: "Alemán", it: "Tedesco", pt: "Alemão", nl: "Duits", tr: "Almanca" },
    countries: ["Germany", "Deutschland", "Austria", "Österreich", "Switzerland", "Schweiz", "Liechtenstein", "Luxembourg", "Belgium"],
  },
  es: {
    code: "es", native: "Español", dir: "ltr",
    names: { en: "Spanish", fr: "Espagnol", de: "Spanisch", ar: "الإسبانية", ja: "スペイン語", ru: "Испанский", "zh-Hant": "西班牙文", "zh-Hans": "西班牙文", ko: "스페인어", es: "Español", it: "Spagnolo", pt: "Espanhol", nl: "Spaans", tr: "İspanyolca" },
    countries: ["Spain", "España", "Mexico", "México", "Argentina", "Colombia", "Chile", "Peru", "Perú", "Latin America", "Latinoamérica"],
  },
  it: {
    code: "it", native: "Italiano", dir: "ltr",
    names: { en: "Italian", fr: "Italien", de: "Italienisch", ar: "الإيطالية", ja: "イタリア語", ru: "Итальянский", "zh-Hant": "義大利文", "zh-Hans": "意大利文", ko: "이탈리아어", es: "Italiano", it: "Italiano", pt: "Italiano", nl: "Italiaans", tr: "İtalyanca" },
    countries: ["Italy", "Italia", "Switzerland", "Svizzera", "San Marino", "Vatican"],
  },
  pt: {
    code: "pt", native: "Português", dir: "ltr",
    names: { en: "Portuguese", fr: "Portugais", de: "Portugiesisch", ar: "البرتغالية", ja: "ポルトガル語", ru: "Португальский", "zh-Hant": "葡萄牙文", "zh-Hans": "葡萄牙文", ko: "포르투갈어", es: "Portugués", it: "Portoghese", pt: "Português", nl: "Portugees", tr: "Portekizce" },
    countries: ["Portugal", "Brazil", "Brasil", "Angola", "Mozambique", "Moçambique", "Cape Verde", "Cabo Verde"],
  },
  nl: {
    code: "nl", native: "Nederlands", dir: "ltr",
    names: { en: "Dutch", fr: "Néerlandais", de: "Niederländisch", ar: "الهولندية", ja: "オランダ語", ru: "Нидерландский", "zh-Hant": "荷蘭文", "zh-Hans": "荷兰文", ko: "네덜란드어", es: "Neerlandés", it: "Olandese", pt: "Neerlandês", nl: "Nederlands", tr: "Felemenkçe" },
    countries: ["Netherlands", "Nederland", "Holland", "Belgium", "België", "Belgique", "Flanders", "Vlaanderen", "Suriname"],
  },
  tr: {
    code: "tr", native: "Türkçe", dir: "ltr",
    names: { en: "Turkish", fr: "Turc", de: "Türkisch", ar: "التركية", ja: "トルコ語", ru: "Турецкий", "zh-Hant": "土耳其文", "zh-Hans": "土耳其文", ko: "튀르키예어", es: "Turco", it: "Turco", pt: "Turco", nl: "Turks", tr: "Türkçe" },
    countries: ["Türkiye", "Turkey", "Türkei", "Turquie", "Cyprus", "Kıbrıs", "Azerbaijan"],
  },
  ar: {
    code: "ar", native: "العربية", dir: "rtl",
    names: { en: "Arabic", fr: "Arabe", de: "Arabisch", ar: "العربية", ja: "アラビア語", ru: "Арабский", "zh-Hant": "阿拉伯文", "zh-Hans": "阿拉伯文", ko: "아랍어", es: "Árabe", it: "Arabo", pt: "Árabe", nl: "Arabisch", tr: "Arapça" },
    countries: [
      "Saudi Arabia", "السعودية", "United Arab Emirates", "UAE", "Emirates", "الإمارات", "Qatar", "قطر", "Kuwait", "الكويت",
      "Bahrain", "البحرين", "Oman", "عُمان", "عمان", "Gulf", "الخليج", "Jordan", "Lebanon", "Egypt", "Tunisia", "تونس", "Morocco", "Algeria", "Libya", "Iraq",
    ],
  },
  ja: {
    code: "ja", native: "日本語", dir: "ltr",
    names: { en: "Japanese", fr: "Japonais", de: "Japanisch", ar: "اليابانية", ja: "日本語", ru: "Японский", "zh-Hant": "日文", "zh-Hans": "日文", ko: "일본어", es: "Japonés", it: "Giapponese", pt: "Japonês", nl: "Japans", tr: "Japonca" },
    countries: ["Japan", "日本", "Nihon", "Nippon"],
  },
  ru: {
    code: "ru", native: "Русский", dir: "ltr",
    names: { en: "Russian", fr: "Russe", de: "Russisch", ar: "الروسية", ja: "ロシア語", ru: "Русский", "zh-Hant": "俄文", "zh-Hans": "俄文", ko: "러시아어", es: "Ruso", it: "Russo", pt: "Russo", nl: "Russisch", tr: "Rusça" },
    countries: ["Russia", "Россия", "Belarus", "Беларусь", "Kazakhstan", "Казахстан", "Kyrgyzstan", "Armenia", "Uzbekistan"],
  },
  "zh-Hant": {
    code: "zh-Hant", native: "繁體中文", dir: "ltr",
    names: { en: "Chinese (Traditional)", fr: "Chinois traditionnel", de: "Chinesisch (traditionell)", ar: "الصينية التقليدية", ja: "中国語（繁体字）", ru: "Китайский (традиционный)", "zh-Hant": "繁體中文", "zh-Hans": "繁体中文", ko: "중국어(번체)", es: "Chino tradicional", it: "Cinese tradizionale", pt: "Chinês tradicional", nl: "Traditioneel Chinees", tr: "Geleneksel Çince" },
    countries: ["Taiwan", "台灣", "臺灣", "Hong Kong", "香港", "Macau", "Macao", "澳門", "中文", "Chinese", "Mandarin", "Cantonese"],
  },
  "zh-Hans": {
    code: "zh-Hans", native: "简体中文", dir: "ltr",
    names: { en: "Chinese (Simplified)", fr: "Chinois simplifié", de: "Chinesisch (vereinfacht)", ar: "الصينية المبسطة", ja: "中国語（簡体字）", ru: "Китайский (упрощённый)", "zh-Hant": "簡體中文", "zh-Hans": "简体中文", ko: "중국어(간체)", es: "Chino simplificado", it: "Cinese semplificato", pt: "Chinês simplificado", nl: "Vereenvoudigd Chinees", tr: "Basitleştirilmiş Çince" },
    countries: ["China", "中国", "中國", "Singapore", "新加坡", "Malaysia", "中文", "Chinese", "Mandarin"],
  },
  ko: {
    code: "ko", native: "한국어", dir: "ltr",
    names: { en: "Korean", fr: "Coréen", de: "Koreanisch", ar: "الكورية", ja: "韓国語", ru: "Корейский", "zh-Hant": "韓文", "zh-Hans": "韩文", ko: "한국어", es: "Coreano", it: "Coreano", pt: "Coreano", nl: "Koreaans", tr: "Korece" },
    countries: ["South Korea", "Korea", "대한민국", "한국", "Hangul"],
  },
};

export const isStudioLocale = (value: unknown): value is StudioLocale =>
  typeof value === "string" && (STUDIO_LOCALES as readonly string[]).includes(value);

/** A language tag from the browser ("zh-TW", "fr-CA", "pt") to a Studio language, if there is one. */
export function studioLocaleOf(tag: string): StudioLocale | null {
  const lower = tag.trim().toLowerCase();
  if (!lower || lower === "*") return null;
  if (lower === "zh" || lower.startsWith("zh-")) return /hant|-tw|-hk|-mo/.test(lower) ? "zh-Hant" : "zh-Hans";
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
