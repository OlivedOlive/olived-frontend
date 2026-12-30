/**
 * Every public page of the site, as one tree: the single source for the footer, the page paths
 * ("breadcrumbs"), the section indexes, the sitemap, llms.txt and the structured data.
 * Adding a page means adding it here; nothing else has to be kept in step.
 *
 * The menu (lib/site.ts navItems) picks its pages from this tree.
 */
import { exportSlug, grades, markets, marketSlug, signatures } from "@/content/catalog";
import { guides } from "@/content/guides";
import type { TopicsCopy } from "@/content/topics/en";

/** Keys of copy.routes, for pages whose name and summary live in the site copy. */
export type CopyRouteKey =
  | "maisonHistory" | "maisonGroves"
  | "qualityCertifications" | "qualityLaboratory" | "qualityTraceability" | "qualityDocuments" | "qualityTrust"
  | "bulkFormats" | "bulkBuying" | "bulkCalculator"
  | "packagedTins" | "packagedPet" | "packagedDistributors"
  | "solutions" | "globalExport" | "buyersImporters" | "buyersRetail" | "buyersFoodservice" | "buyersIndustry" | "buyersOrganic"
  | "privateLabelHow" | "privateLabelPackaging" | "privateLabelStudio" | "privateLabelMarkets"
  | "harvestReport" | "tradeFairs" | "newsletter"
  | "buyersHotels" | "buyersCosmetics" | "sampleBox" | "guides" | "gradeChecker" | "glossary"
  | "containerPlanner" | "labelChecker" | "logoPreview" | "packagingFinder" | "orderPlanner" | "importDuties"
  | "tunisianOliveOil" | "certificateReader" | "questions"
  | "landedCost" | "marketPrices" | "usaImport" | "quotas" | "bottling" | "organicLabel" | "lotCheck" | "packagingRules" | "purchaseSpec"
  | "marketReport" | "usaCompare" | "harvestWatch" | "quotaNews" | "labelChoice" | "shopPrice" | "supplyPlanner"
  | "compareOffers" | "priceAlert" | "priceBox" | "bookCall" | "companyPresentation" | "cookies";

/** Keys of common.nav in the dictionary: the menu pages. */
export type NavKey = "home" | "maison" | "quality" | "bulk" | "packaged" | "privateLabel" | "contact";

/** The buyer topic pages, whose texts live in content/topics. */
export type TopicKey = Exclude<keyof TopicsCopy, "questions" | "checked" | "install">;

export type RouteName =
  | { kind: "topic"; key: TopicKey }
  | { kind: "nav"; key: NavKey }
  | { kind: "copy"; key: CopyRouteKey }
  | { kind: "grade"; key: (typeof grades)[number]["key"] }
  | { kind: "signature"; key: (typeof signatures)[number]["key"] }
  | { kind: "market"; code: string }
  | { kind: "exportMarket"; code: string }
  | { kind: "guide"; key: (typeof guides)[number]["key"] };

export type Route = {
  path: string;
  parent: string | null;
  name: RouteName;
  /** Shown in its section's index and the footer. Country pages are listed on their own index instead. */
  listed: boolean;
};

const nav = (path: string, key: NavKey, parent: string | null = "/"): Route => ({ path, parent, name: { kind: "nav", key }, listed: true });
const page = (path: string, parent: string, key: CopyRouteKey): Route => ({ path, parent, name: { kind: "copy", key }, listed: true });
const topic = (path: string, parent: string, key: TopicKey): Route => ({ path, parent, name: { kind: "topic", key }, listed: true });
/** A page reached from other pages and the search, but not listed in its section's index and the footer. */
const unlisted = (path: string, parent: string, key: CopyRouteKey): Route => ({ ...page(path, parent, key), listed: false });

export const routes: Route[] = [
  nav("/", "home", null),

  page("/solutions", "/", "solutions"),

  nav("/bulk-olive-oil", "bulk", "/solutions"),
  ...grades.map((g): Route => ({ path: `/bulk-olive-oil/${g.slug}`, parent: "/bulk-olive-oil", name: { kind: "grade", key: g.key }, listed: true })),
  page("/bulk-olive-oil/formats", "/bulk-olive-oil", "bulkFormats"),
  page("/bulk-olive-oil/how-to-buy", "/bulk-olive-oil", "bulkBuying"),
  unlisted("/bulk-olive-oil/calculator", "/bulk-olive-oil", "bulkCalculator"),
  page("/bulk-olive-oil/container-planner", "/bulk-olive-oil", "containerPlanner"),
  page("/bulk-olive-oil/purchase-specification", "/bulk-olive-oil", "purchaseSpec"),

  nav("/packaged-products", "packaged", "/solutions"),
  ...signatures.map((s): Route => ({ path: `/packaged-products/${s.slug}`, parent: "/packaged-products", name: { kind: "signature", key: s.key }, listed: true })),
  page("/packaged-products/tins", "/packaged-products", "packagedTins"),
  page("/packaged-products/pet", "/packaged-products", "packagedPet"),
  page("/packaged-products/distributors", "/packaged-products", "packagedDistributors"),
  topic("/packaged-products/sales-kit", "/packaged-products", "salesKit"),

  nav("/private-label", "privateLabel", "/solutions"),
  page("/private-label/how-it-works", "/private-label", "privateLabelHow"),
  page("/private-label/packaging", "/private-label", "privateLabelPackaging"),
  page("/private-label/label-design", "/private-label", "privateLabelStudio"),
  page("/private-label/markets", "/private-label", "privateLabelMarkets"),
  page("/private-label/label-checker", "/private-label", "labelChecker"),
  page("/private-label/logo-preview", "/private-label", "logoPreview"),
  page("/private-label/bottle-at-origin", "/private-label", "bottling"),
  page("/private-label/white-label-or-private-label", "/private-label", "labelChoice"),
  page("/private-label/organic", "/private-label", "organicLabel"),
  page("/private-label/eu-packaging-rules", "/private-label", "packagingRules"),
  ...markets.map((m): Route => ({
    path: `/private-label/markets/${marketSlug(m.code)}`, parent: "/private-label/markets", name: { kind: "market", code: m.code }, listed: false,
  })),

  page("/global-export", "/", "globalExport"),
  ...markets.map((m): Route => ({
    path: `/global-export/${exportSlug(m.code)}`, parent: "/global-export", name: { kind: "exportMarket", code: m.code }, listed: false,
  })),
  page("/trade-fairs", "/global-export", "tradeFairs"),
  page("/harvest-report", "/global-export", "harvestReport"),
  page("/newsletter", "/global-export", "newsletter"),
  page("/global-export/import-duties", "/global-export", "importDuties"),
  page("/global-export/duty-free-quotas", "/global-export", "quotas"),
  page("/global-export/import-to-usa", "/global-export", "usaImport"),
  page("/global-export/tunisia-or-spain-for-usa", "/global-export", "usaCompare"),
  page("/global-export/eu-quota-news", "/global-export", "quotaNews"),
  page("/market-prices", "/global-export", "marketPrices"),
  page("/price-alert", "/global-export", "priceAlert"),
  page("/price-box", "/global-export", "priceBox"),
  page("/market-report", "/global-export", "marketReport"),
  page("/harvest-watch", "/global-export", "harvestWatch"),
  topic("/global-export/shipping-times", "/global-export", "arrival"),
  topic("/global-export/import-to-china", "/global-export", "china"),
  topic("/global-export/import-to-brazil", "/global-export", "brazil"),
  topic("/global-export/import-to-uk", "/global-export", "importUk"),
  topic("/global-export/import-to-canada", "/global-export", "importCanada"),
  topic("/global-export/import-to-japan", "/global-export", "importJapan"),
  topic("/global-export/import-to-germany", "/global-export", "importGermany"),
  topic("/global-export/import-to-saudi-arabia", "/global-export", "importSaudi"),
  topic("/global-export/import-to-france", "/global-export", "importFrance"),
  topic("/global-export/import-to-italy", "/global-export", "importItaly"),
  topic("/global-export/import-to-spain", "/global-export", "importSpain"),
  topic("/global-export/import-to-netherlands", "/global-export", "importNetherlands"),
  topic("/global-export/import-to-south-korea", "/global-export", "importKorea"),
  topic("/global-export/import-to-uae", "/global-export", "importEmirates"),

  nav("/quality", "quality"),
  page("/quality/certifications", "/quality", "qualityCertifications"),
  page("/quality/laboratory", "/quality", "qualityLaboratory"),
  page("/quality/traceability", "/quality", "qualityTraceability"),
  page("/quality/documents", "/quality", "qualityDocuments"),
  page("/quality/grade-checker", "/quality", "gradeChecker"),
  page("/quality/certificate-of-analysis", "/quality", "certificateReader"),
  page("/quality/check-a-lot", "/quality", "lotCheck"),
  topic("/quality/mineral-oil-moah", "/quality", "moah"),
  topic("/quality/supplier-file", "/quality", "supplierFile"),
  topic("/quality/storage-and-shelf-life", "/quality", "storage"),
  topic("/quality/carbon-footprint", "/quality", "carbon"),
  unlisted("/quality/trust-centre", "/quality", "qualityTrust"),

  unlisted("/buyers/importers", "/solutions", "buyersImporters"),
  unlisted("/buyers/supermarkets", "/solutions", "buyersRetail"),
  unlisted("/buyers/foodservice", "/solutions", "buyersFoodservice"),
  unlisted("/buyers/food-manufacturers", "/solutions", "buyersIndustry"),
  unlisted("/buyers/organic", "/solutions", "buyersOrganic"),
  unlisted("/buyers/hotels", "/solutions", "buyersHotels"),
  unlisted("/buyers/cosmetics", "/solutions", "buyersCosmetics"),
  page("/sample-box", "/solutions", "sampleBox"),
  page("/solutions/packaging-finder", "/solutions", "packagingFinder"),
  page("/solutions/order-planner", "/solutions", "orderPlanner"),
  page("/solutions/landed-cost", "/solutions", "landedCost"),
  page("/solutions/compare-offers", "/solutions", "compareOffers"),
  page("/solutions/shop-price", "/solutions", "shopPrice"),
  page("/solutions/supply-planner", "/solutions", "supplyPlanner"),
  topic("/solutions/reserve-your-oil", "/solutions", "reserve"),
  topic("/solutions/taste-finder", "/solutions", "taste"),

  page("/guides", "/", "guides"),
  page("/glossary", "/guides", "glossary"),
  page("/questions", "/guides", "questions"),
  page("/tunisian-olive-oil", "/guides", "tunisianOliveOil"),
  topic("/tunisian-olive-oil/data", "/guides", "data"),
  topic("/guides/avoid-fake-olive-oil", "/guides", "fake"),
  topic("/guides/safe-payment", "/guides", "payment"),
  ...guides.map((g): Route => ({ path: `/guides/${g.slug}`, parent: "/guides", name: { kind: "guide", key: g.key }, listed: true })),

  nav("/maison", "maison"),
  page("/maison/history", "/maison", "maisonHistory"),
  page("/maison/groves-and-mill", "/maison", "maisonGroves"),
  topic("/maison/team", "/maison", "team"),
  page("/company-presentation", "/maison", "companyPresentation"),
  topic("/maison/film", "/maison", "films"),
  topic("/my-olived", "/maison", "account"),

  nav("/contact", "contact"),
  page("/book-a-call", "/contact", "bookCall"),
  topic("/tender", "/contact", "tender"),
  unlisted("/cookies", "/", "cookies"),
  { ...topic("/privacy", "/", "privacy"), listed: false },
];

const byPath = new Map(routes.map((r) => [r.path, r]));

export const routeAt = (path: string) => byPath.get(path);

/** The pages listed under a section, in order. */
export const childrenOf = (path: string) => routes.filter((r) => r.parent === path && r.listed);

/** The route and its ancestors, from the home page down: the page path. */
export function trail(path: string): Route[] {
  const out: Route[] = [];
  for (let r = byPath.get(path); r; r = r.parent ? byPath.get(r.parent) : undefined) out.unshift(r);
  return out;
}
