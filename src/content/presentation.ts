import type { Locale } from "@/i18n/config";

/** The size of each PDF of the company presentation. Written by `npm run presentation`: do not change by hand. */
export const presentation: Record<Locale, string> = {
  en: "2.2 MB", fr: "2.2 MB", de: "2.2 MB", es: "2.2 MB", it: "2.2 MB", pt: "2.2 MB", nl: "2.2 MB", tr: "2.2 MB", ar: "2.2 MB", ja: "2.4 MB", ru: "2.6 MB", "zh-Hant": "2.4 MB", "zh-Hans": "2.4 MB", ko: "2.3 MB",
};
export const presentationHref = (locale: Locale) => `/downloads/presentation/olived-company-presentation-${locale}.pdf`;
