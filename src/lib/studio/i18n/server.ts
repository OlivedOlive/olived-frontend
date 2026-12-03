import { cookies, headers } from "next/headers";
import { cache } from "react";
import { LOCALE_COOKIE } from "@/i18n/config";
import { CATALOGS } from "./catalogs";
import { isStudioLocale, matchStudioLocale, STUDIO_LANG_COOKIE, STUDIO_LANGUAGES, type StudioLocale } from "./config";

/**
 * The visitor's Studio language: their saved choice, else the website's language, else their browser's
 * languages, else English.
 * Reads the request, so call it inside a Suspense boundary. Cached for one render.
 */
export const getStudioLocale = cache(async (): Promise<StudioLocale> => {
  const jar = await cookies();
  const saved = jar.get(STUDIO_LANG_COOKIE)?.value;
  if (isStudioLocale(saved)) return saved;
  // Someone coming from the website keeps the language they read it in (en, fr or ar).
  const website = jar.get(LOCALE_COOKIE)?.value;
  if (isStudioLocale(website)) return website;
  return matchStudioLocale((await headers()).get("accept-language"));
});

/** The language, its direction and its messages, for Server Components and generateMetadata. */
export async function getStudioI18n() {
  const locale = await getStudioLocale();
  return { locale, dir: STUDIO_LANGUAGES[locale].dir, m: CATALOGS[locale] };
}
