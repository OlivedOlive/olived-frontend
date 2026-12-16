import { grades } from "@/content/catalog";
import { commercial } from "@/content/commercial";
import { fill, getSiteCopy } from "@/content/copy";
import { library, libraryHref } from "@/content/evidence";
import { localizeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { categoryLabels } from "./categories";
import { routeName } from "./route-names";
import { routeAt, routes } from "./routes";

export type SearchGroup = "pages" | "sections" | "downloads" | "questions" | "actions";

export type SearchItem = {
  href: string;
  title: string;
  text: string;
  group: SearchGroup;
  /** Where the result lives (the section's name), shown under the title. */
  where?: string;
  /** Extra words that should find the item, not shown. */
  keywords?: string;
  /** A file: opened as a download, not as a page. */
  file?: boolean;
};

export type SearchLabels = Awaited<ReturnType<typeof getSiteCopy>>["ui"]["search"];

/**
 * Everything the site search can find, in the page's language: every page of the route tree,
 * the home page sections, the downloads, the documents sent on request, the buyer questions and
 * the two main actions. Built on the server and handed to the header with the labels.
 */
export async function buildSearchIndex(locale: Locale, t: Dictionary): Promise<SearchItem[]> {
  const copy = await getSiteCopy(locale);
  const names = { t, copy, locale };
  const href = (path: string) => localizeHref(locale, path);
  const contact = (params: Record<string, string>) => `${href("/contact")}?${new URLSearchParams(params)}#enquiry`;
  const items: SearchItem[] = [];

  // Every page, with the name of the section it belongs to.
  for (const route of routes) {
    const { name, description } = routeName(route, names);
    const parent = route.parent && route.parent !== "/" ? routeAt(route.parent) : undefined;
    const where = parent ? routeName(parent, names).name : undefined;
    items.push({ href: href(route.path), title: name, text: description, group: "pages", where, keywords: route.path.replaceAll("-", " ") });
  }

  // The sections of the home page.
  const home = t.common.nav.home;
  const b = copy.business;
  const sections: [string, string, string][] = [
    ["solutions", copy.routes.solutions.name, b.solutions.title],
    ["quality", b.quality.label, b.quality.title],
    ["grove", b.grove.label, b.grove.title],
    ["export", copy.routes.globalExport.name, b.pages.exportTitle],
    ["start", b.start.label, b.start.title],
    ["quote", b.quote.label, b.quote.title],
  ];
  for (const [id, title, text] of sections) items.push({ href: `${href("/")}#${id}`, title, text, group: "sections", where: home });

  // Downloads and documents.
  const cm = copy.commercial;
  items.push({ href: commercial.catalogue.href, title: cm.catalogue, text: cm.catalogueText, group: "downloads", where: `PDF · ${commercial.catalogue.size}`, keywords: "pdf catalog brochure", file: true });
  for (const g of grades) {
    items.push({
      href: commercial.specSheetHref(locale, g.slug),
      title: fill(cm.specSheet, { grade: t.bulk[g.key].title }),
      text: cm.specSheetText,
      group: "downloads",
      where: "PDF · A4",
      keywords: "pdf spec specification technical data sheet",
      file: true,
    });
  }
  // The two parts of the document library, then what it offers on request.
  const docs = copy.qualityDocuments;
  for (const key of ["technical", "export"] as const) {
    items.push({ href: href(libraryHref(key)), title: docs.categories[key].name, text: docs.categories[key].text, group: "pages", where: copy.routes.qualityDocuments.name, keywords: "documents certificates library" });
  }
  for (const { key, status, category } of library) {
    if (status === "download") continue;
    const doc = docs.items[key];
    items.push({ href: href(libraryHref(category)), title: doc.name, text: doc.text, group: "downloads", where: docs.states[status], keywords: "certificate document" });
  }

  // Buyer questions, answered on the How to buy page.
  const faqWhere = routeName(routeAt("/bulk-olive-oil/how-to-buy")!, names).name;
  for (const f of t.bulk.faq.items) items.push({ href: `${href("/bulk-olive-oil/how-to-buy")}#questions`, title: f.q, text: f.a, group: "questions", where: faqWhere });

  // The main actions: a quote, and the enquiry categories that are not a page of their own.
  const categories = categoryLabels(t);
  items.push({ href: `${href("/")}#quote`, title: t.common.requestQuote, text: b.quote.text, group: "actions", keywords: "price prices offer quotation contact buy" });
  items.push({ href: contact({ interest: "packaged" }), title: categories.packaged, text: copy.quote.packagedText, group: "actions", keywords: "orzeta wholesale retailer importer" });
  items.push({ href: contact({ interest: "distributor" }), title: categories.distributor, text: copy.quote.distributorText, group: "actions", keywords: "distributor territory partner represent" });
  items.push({ href: contact({ interest: "general" }), title: categories.general, text: b.form.generalText, group: "actions", keywords: "question contact" });
  items.push({ href: contact({ interest: "sample" }), title: categories.sample, text: copy.commercial.sampleLead, group: "actions", keywords: "sample samples test" });

  return items;
}
