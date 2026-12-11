import { grades } from "@/content/catalog";
import { commercial } from "@/content/commercial";
import { fill, getSiteCopy } from "@/content/copy";
import { localizeHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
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
 * the home page chapters, the downloads, the documents sent on request, the buyer questions and
 * the two main actions. Built on the server and handed to the header with the labels.
 */
export async function buildSearchIndex(locale: Locale, t: Dictionary): Promise<SearchItem[]> {
  const copy = await getSiteCopy(locale);
  const names = { t, copy, locale };
  const href = (path: string) => localizeHref(locale, path);
  const contact = (params: Record<string, string>) => `${href("/contact")}?${new URLSearchParams(params)}`;
  const items: SearchItem[] = [];

  // Every page, with the name of the section it belongs to.
  for (const route of routes) {
    const { name, description } = routeName(route, names);
    const parent = route.parent && route.parent !== "/" ? routeAt(route.parent) : undefined;
    const where = parent ? routeName(parent, names).name : undefined;
    items.push({ href: href(route.path), title: name, text: description, group: "pages", where, keywords: route.path.replaceAll("-", " ") });
  }

  // The chapters of the home page.
  const home = t.common.nav.home;
  const ch = copy.homeChapters;
  const hx = copy.homeExtra;
  const chapters: [string, { label: string; title: string }][] = [
    ["strength", ch.strength], ["sourcing", ch.possibilities], ["promise", ch.promise], ["origin", ch.origin],
    ["legacy", ch.legacy], ["craft", ch.craft], ["signature", ch.signature],
    ["studio", { label: hx.chapters.yourSignature, title: t.privateLabel.studio.title }],
    ["export", { label: hx.chapters.beyondBorders, title: t.home.export.title }],
    ["evidence", hx.chapters.evidence],
    ["dialogue", ch.dialogue],
    ["export-enquiry", ch.nextChapter],
  ];
  for (const [id, c] of chapters) items.push({ href: `${href("/")}#${id}`, title: c.label, text: c.title, group: "sections", where: home });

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
  for (const key of ["coa", "organicCert", "originCert"] as const) {
    const doc = copy.qualityDocuments.items[key];
    items.push({ href: contact({ topic: `${copy.ui.requestDocument}: ${doc.name}` }), title: doc.name, text: doc.text, group: "downloads", where: cm.onRequestTitle, keywords: "certificate document" });
  }

  // Buyer questions, answered on the How to buy page.
  const faqWhere = routeName(routeAt("/bulk-olive-oil/how-to-buy")!, names).name;
  for (const f of t.bulk.faq.items) items.push({ href: `${href("/bulk-olive-oil/how-to-buy")}#questions`, title: f.q, text: f.a, group: "questions", where: faqWhere });

  // The two main actions.
  items.push({ href: `${href("/")}#export-enquiry`, title: t.common.requestQuote, text: t.home.export.lead, group: "actions", keywords: "price prices offer quotation contact buy" });
  items.push({ href: contact({ topic: copy.ui.requestSample }), title: copy.ui.requestSample, text: copy.commercial.sampleLead, group: "actions", keywords: "sample samples test" });

  return items;
}
