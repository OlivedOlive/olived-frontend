import type { MetadataRoute } from "next";
import { localizeHref, locales, type Locale } from "@/i18n/config";
import { reportMonths } from "@/lib/market-prices";
import { routes } from "@/lib/routes";
import { site } from "@/lib/site";
import { listedPages } from "@/lib/site-pages";

/** Every page of the route tree and every earlier market report in every language, each listing its translations. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (locale: Locale, href: string) => `${site.url}${localizeHref(locale, href)}`;

  // The newest report is /market-report itself.
  const reports = (await reportMonths()).slice(1).map((month) => `/market-report/${month}`);

  const listed = await listedPages();
  return [...routes.map((r) => r.path), ...reports].filter(listed).flatMap((path) =>
    locales.map((locale) => ({
      url: url(locale, path),
      // The main pages first: home, then the menu pages, then the section pages.
      priority: path === "/" ? 1 : path.split("/").length === 2 ? 0.8 : 0.6,
      alternates: { languages: { ...Object.fromEntries(locales.map((l) => [l, url(l, path)])), "x-default": url("en", path) } },
    })),
  );
}
