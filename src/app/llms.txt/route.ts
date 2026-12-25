import { EVOO_LIMITS, figures, markets } from "@/content/catalog";
import { englishCopy as copy } from "@/content/copy";
import { localizeHref, locales } from "@/i18n/config";
import t from "@/i18n/dictionaries/en";
import { countryName, routeName } from "@/lib/route-names";
import { childrenOf, routeAt } from "@/lib/routes";
import { orzetaSite, site } from "@/lib/site";
import { listedPages } from "@/lib/site-pages";

/**
 * /llms.txt: a plain-text guide to the site for AI assistants (llmstxt.org), in English, built
 * from the same route tree and catalogue as the pages, so it can never disagree with them.
 */
export async function GET() {
  const listed = await listedPages();
  const names = { t, copy, locale: "en" as const };
  const url = (path: string) => `${site.url}${localizeHref("en", path)}`;
  const line = (path: string) => {
    const r = routeAt(path)!;
    const { name, description } = routeName(r, names);
    return `- [${name}](${url(path)}): ${description}`;
  };
  const under = (path: string) => childrenOf(path).filter((r) => listed(r.path)).map((r) => line(r.path));
  const section = (path: string) => (listed(path) ? [`## ${routeName(routeAt(path)!, names).name}`, "", line(path), ...under(path), ""] : []);

  const body = [
    `# ${site.name}`,
    "",
    `> ${t.meta.siteDescription}`,
    "",
    `${site.name} is based in Sfax, Tunisia, and exports extra virgin olive oil from all over Tunisia, three ways: in bulk, under its own brand ORZETA (${orzetaSite.href}), and as private label under the buyer's brand. Buyers design private-label labels in OLIVED Studio (${site.url}/studio), with a label template and automatic checks for each country.`,
    "",
    "## Key facts",
    "",
    `- Family olive growing since ${figures.founded}; OLIVED founded and exporting since ${figures.exportingSince}`,
    `- ${figures.hectares.toLocaleString("en-US")} ha of plantations; ${figures.tonnesPerYear.toLocaleString("en-US")} t of olive oil a year`,
    `- Extraction ${figures.extractionTonnesPerDay} t/day, cold milling at ${figures.maxMillingCelsius} °C or below; ${figures.storageTonnes} t stainless-steel storage`,
    `- Present in more than ${figures.countries} countries; ${figures.clients}+ clients served`,
    "- Laboratory recognised by the International Olive Council (IOC); exports verified by the ONH; ISO 22000, EU and USDA Organic, Bio and Halal certification; SGS analysis before shipment",
    "- Grades: extra virgin olive oil, conventional and organic (EU Organic, USDA NOP)",
    `- Extra virgin limits (IOC trade standard): ${EVOO_LIMITS.map((l) => `${copy.qualityLaboratory.limits[l.key].name} ${l.limit}${l.unit ? ` ${l.unit}` : ""}`).join("; ")}`,
    "- Bulk formats: barrels, carton totes, IBC totes, flexitanks (20–23 t), road tankers (~28 t), bulk vessels (500 t)",
    "- Retail packaging: glass (Marasca 250 ml–1 L, Dorica 250–750 ml), PET and tin (1, 3 and 5 L)",
    `- Private-label templates for ${markets.length} countries: ${markets.map((m) => countryName(m.code, "en")).join(", ")}`,
    `- Contact: ${site.email}, ${site.phoneDisplay}, ${site.address.street}, ${site.address.city}, ${site.address.country}`,
    "",
    ...section("/solutions"),
    ...section("/bulk-olive-oil"),
    ...section("/packaged-products"),
    ...section("/private-label"),
    ...section("/quality"),
    ...section("/global-export"),
    ...section("/guides"),
    ...section("/maison"),
    "## Contact",
    "",
    line("/contact"),
    ...under("/contact"),
    "",
    "## Languages",
    "",
    `Every page exists in ${locales.length} languages, under /{language}/: ${locales.join(", ")}.`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
