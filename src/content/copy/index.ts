import type { Locale } from "@/i18n/config";
import enTopics, { type TopicsCopy } from "@/content/topics/en";
import en, { type SiteCopy as PageCopy } from "./en";

/** Every text of the public pages: the site copy, and the buyer topic pages (content/topics). */
export type SiteCopy = PageCopy & { topics: TopicsCopy };
export const englishCopy: SiteCopy = { ...en, topics: enTopics };

/** A translation: any part of the English copy, same shape. Missing strings fall back to English. */
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends string ? string : DeepPartial<T[K]> };

const translations: Partial<Record<Locale, () => Promise<DeepPartial<PageCopy>>>> = {
  fr: () => import("./fr").then((m) => m.default),
  de: () => import("./de").then((m) => m.default),
  es: () => import("./es").then((m) => m.default),
  it: () => import("./it").then((m) => m.default),
  pt: () => import("./pt").then((m) => m.default),
  nl: () => import("./nl").then((m) => m.default),
  tr: () => import("./tr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  ja: () => import("./ja").then((m) => m.default),
  ru: () => import("./ru").then((m) => m.default),
  "zh-Hans": () => import("./zh-Hans").then((m) => m.default),
  "zh-Hant": () => import("./zh-Hant").then((m) => m.default),
  ko: () => import("./ko").then((m) => m.default),
};

/** The topic pages of each language, in the same way. */
const topics: Partial<Record<Locale, () => Promise<DeepPartial<TopicsCopy>>>> = {
  fr: () => import("@/content/topics/fr").then((m) => m.default),
  de: () => import("@/content/topics/de").then((m) => m.default),
  es: () => import("@/content/topics/es").then((m) => m.default),
  it: () => import("@/content/topics/it").then((m) => m.default),
  pt: () => import("@/content/topics/pt").then((m) => m.default),
  nl: () => import("@/content/topics/nl").then((m) => m.default),
  tr: () => import("@/content/topics/tr").then((m) => m.default),
  ar: () => import("@/content/topics/ar").then((m) => m.default),
  ja: () => import("@/content/topics/ja").then((m) => m.default),
  ru: () => import("@/content/topics/ru").then((m) => m.default),
  "zh-Hant": () => import("@/content/topics/zh-Hant").then((m) => m.default),
  "zh-Hans": () => import("@/content/topics/zh-Hans").then((m) => m.default),
  ko: () => import("@/content/topics/ko").then((m) => m.default),
};

function merge<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base;
  if (typeof base === "string") return (typeof over === "string" && over ? over : base) as T;
  // Lists keep their English length and order; each item is translated in place.
  if (Array.isArray(base)) return base.map((item, i) => merge(item, Array.isArray(over) ? over[i] : undefined)) as T;
  const out = { ...(base as Record<string, unknown>) };
  for (const key of Object.keys(out)) out[key] = merge(out[key], (over as Record<string, unknown>)[key]);
  return out as T;
}

export async function getSiteCopy(locale: Locale): Promise<SiteCopy> {
  const [own, ownTopics] = await Promise.all([translations[locale]?.(), topics[locale]?.()]);
  return { ...merge(en, own), topics: merge(enTopics, ownTopics) };
}

/** "Design a label for {country}" + { country: "Japan" }. */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

