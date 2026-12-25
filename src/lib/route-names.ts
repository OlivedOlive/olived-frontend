import { fill, type SiteCopy } from "@/content/copy";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { routeAt, type Route } from "./routes";

/** The sections of the company page, which are also their ids there; the fourth is the request form. */
type CompanySection = "figures" | "groves" | "story";

export type NameContext = { t: Dictionary; copy: SiteCopy; locale: Locale };

/** A country's name in the page's language ("JP" -> "Japan", "Japon", "日本"). */
export function countryName(code: string, locale: Locale): string {
  try {
    // The short name is "Palestine"; the long one is a description of the territory.
    return new Intl.DisplayNames([locale], { type: "region", style: code === "PS" ? "short" : "long" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** A language's name in the page's language ("ar" -> "Arabic", "arabe"). */
export function languageName(code: string, locale: Locale): string {
  try {
    const name = new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code;
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  } catch {
    return code;
  }
}

/** In an English sentence some countries take "the" ("for the United States"). */
const WITH_THE = new Set(["US", "GB", "AE", "NL"]);
export const withArticle = (code: string, country: string, locale: Locale) => (locale === "en" && WITH_THE.has(code) ? `the ${country}` : country);

/** "Tunisian olive oil for Germany", in the page's language. */
export const exportTitle = (code: string, copy: SiteCopy, locale: Locale) =>
  fill(copy.leads.country.title, { country: withArticle(code, countryName(code, locale), locale) });

/** The name and summary of a menu address: a page, or a part of the document library ("/quality/documents#export") or of the company page ("/maison#story"). */
export function linkName(address: string, names: NameContext): { name: string; description: string } {
  const [path, category] = address.split("#") as [string, string | undefined];
  if (category === "technical" || category === "export") {
    const { name, text } = names.copy.qualityDocuments.categories[category];
    return { name, description: text };
  }
  if (path === "/maison" && category) {
    if (category === "request") return { name: names.t.common.requestQuote, description: names.copy.business.quote.text };
    const { name, text } = names.copy.company[category as CompanySection];
    return { name, description: text };
  }
  return routeName(routeAt(path)!, names);
}

const navDescription = (t: Dictionary, key: string): string => {
  const meta = t.meta as unknown as Record<string, { description?: string; ogDescription?: string } | undefined>;
  const entry = meta[key];
  return entry?.description ?? entry?.ogDescription ?? t.meta.siteDescription;
};

/** The visible name and the one-line summary of a page, in the page's language. */
export function routeName(route: Route, { t, copy, locale }: NameContext): { name: string; description: string } {
  const n = route.name;
  switch (n.kind) {
    case "nav":
      return { name: t.common.nav[n.key], description: navDescription(t, n.key) };
    case "copy":
      return copy.routes[n.key];
    case "topic":
      return copy.topics[n.key];
    case "grade":
      return { name: t.bulk[n.key].title, description: t.bulk[n.key].text };
    case "signature":
      return { name: t.packaged.collection[n.key].title, description: t.packaged.collection[n.key].text };
    case "market": {
      const country = countryName(n.code, locale);
      return { name: country, description: fill(copy.market.lead, { country }) };
    }
    case "guide":
      return { name: copy.guides.items[n.key].title, description: copy.guides.items[n.key].lead };
    case "exportMarket": {
      const country = countryName(n.code, locale);
      return { name: exportTitle(n.code, copy, locale), description: fill(copy.leads.country.lead, { country: withArticle(n.code, country, locale) }) };
    }
  }
}
