import type { MetadataRoute } from "next";
import { localizeHref, locales, type Locale } from "@/i18n/config";
import { routes } from "@/lib/routes";
import { site } from "@/lib/site";

/** Every page of the route tree in every language, each listing its translations. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (locale: Locale, href: string) => `${site.url}${localizeHref(locale, href)}`;

  return routes.flatMap(({ path }) =>
    locales.map((locale) => ({
      url: url(locale, path),
      // The main pages first: home, then the menu pages, then the section pages.
      priority: path === "/" ? 1 : path.split("/").length === 2 ? 0.8 : 0.6,
      alternates: { languages: { ...Object.fromEntries(locales.map((l) => [l, url(l, path)])), "x-default": url("en", path) } },
    })),
  );
}
