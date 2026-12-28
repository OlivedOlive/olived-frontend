import type { Interest } from "./enquiry";
import type { Metadata } from "next";
import { getSiteCopy } from "@/content/copy";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { routeName, type NameContext } from "./route-names";
import { routeAt, trail } from "./routes";
import { openGraphDefaults } from "./site";

/** Everything a section page needs: language, dictionary, site copy and a link helper. */
export async function getPageContext() {
  const { locale, t } = await getDictionary();
  const copy = await getSiteCopy(locale);
  const names: NameContext = { t, copy, locale };
  const href = (path: string) => localizeHref(locale, path);
  return { locale, t, copy, names, href };
}
export type PageContext = Awaited<ReturnType<typeof getPageContext>>;

/** Title, description, language alternates and social card of a section page, from the route tree. */
export async function sectionPageMetadata(path: string): Promise<Metadata> {
  const { locale, t, names } = await getPageContext();
  const route = routeAt(path);
  if (!route) return {};
  const { name, description } = routeName(route, names);
  // "Organic Extra Virgin Olive Oil · Bulk Oil": the page, then its section.
  const section = trail(path)[1];
  const title = section && section.path !== path ? `${name} · ${routeName(section, names).name}` : name;
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { ...openGraphDefaults(t.meta.ogImageAlt), title, description, url: localizeHref(locale, path) },
  };
}

/**
 * The contact page's form with what the buyer already chose: enquiry category, grade, shipment
 * format, product (its English name, as in QuoteSection), the market, how the label
 * starts, and a subject.
 */
export function contactHref(href: (path: string) => string, options: { interest?: Interest; topic?: string; grade?: "Conventional" | "Organic"; format?: string; product?: string; size?: string; artwork?: "have" | "help" | "studio" | "quote"; destination?: string }) {
  const query = new URLSearchParams();
  if (options.interest) query.set("interest", options.interest);
  if (options.grade) query.set("grade", options.grade);
  if (options.format) query.set("format", options.format);
  if (options.product) query.set("product", options.product);
  if (options.size) query.set("size", options.size);
  if (options.destination) query.set("destination", options.destination);
  if (options.artwork) query.set("artwork", options.artwork);
  if (options.topic) query.set("topic", options.topic);
  const q = query.toString();
  return `${href("/contact")}${q ? `?${q}` : ""}#enquiry`;
}
