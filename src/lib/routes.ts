/**
 * Every public page of the site, as one tree: the single source for the footer, the page paths
 * ("breadcrumbs"), the section indexes, the sitemap, llms.txt and the structured data.
 * Adding a page means adding it here; nothing else has to be kept in step.
 *
 * The seven main pages are the menu (lib/site.ts navItems, unchanged). The pages below them are
 * reached from their section's page, the footer and the page paths.
 */
import { grades, markets, marketSlug, signatures } from "@/content/catalog";

/** Keys of copy.routes, for pages whose name and summary live in the site copy. */
export type CopyRouteKey =
  | "maisonHistory" | "maisonGroves"
  | "qualityCertifications" | "qualityLaboratory" | "qualityTraceability" | "qualityDocuments"
  | "bulkFormats" | "bulkBuying"
  | "packagedDistributors"
  | "privateLabelHow" | "privateLabelPackaging" | "privateLabelStudio" | "privateLabelMarkets";

/** Keys of common.nav in the dictionary: the menu pages. */
export type NavKey = "home" | "maison" | "quality" | "bulk" | "packaged" | "privateLabel" | "contact";

export type RouteName =
  | { kind: "nav"; key: NavKey }
  | { kind: "copy"; key: CopyRouteKey }
  | { kind: "grade"; key: (typeof grades)[number]["key"] }
  | { kind: "signature"; key: (typeof signatures)[number]["key"] }
  | { kind: "market"; code: string };

export type Route = {
  path: string;
  parent: string | null;
  name: RouteName;
  /** Shown in its section's index and the footer. Country pages are listed on their own index instead. */
  listed: boolean;
};

const nav = (path: string, key: NavKey, parent: string | null = "/"): Route => ({ path, parent, name: { kind: "nav", key }, listed: true });
const page = (path: string, parent: string, key: CopyRouteKey): Route => ({ path, parent, name: { kind: "copy", key }, listed: true });

export const routes: Route[] = [
  nav("/", "home", null),

  nav("/bulk-olive-oil", "bulk"),
  ...grades.map((g): Route => ({ path: `/bulk-olive-oil/${g.slug}`, parent: "/bulk-olive-oil", name: { kind: "grade", key: g.key }, listed: true })),
  page("/bulk-olive-oil/formats", "/bulk-olive-oil", "bulkFormats"),
  page("/bulk-olive-oil/how-to-buy", "/bulk-olive-oil", "bulkBuying"),

  nav("/packaged-products", "packaged"),
  ...signatures.map((s): Route => ({ path: `/packaged-products/${s.slug}`, parent: "/packaged-products", name: { kind: "signature", key: s.key }, listed: true })),
  page("/packaged-products/distributors", "/packaged-products", "packagedDistributors"),

  nav("/private-label", "privateLabel"),
  page("/private-label/how-it-works", "/private-label", "privateLabelHow"),
  page("/private-label/packaging", "/private-label", "privateLabelPackaging"),
  page("/private-label/label-design", "/private-label", "privateLabelStudio"),
  page("/private-label/markets", "/private-label", "privateLabelMarkets"),
  ...markets.map((m): Route => ({
    path: `/private-label/markets/${marketSlug(m.code)}`, parent: "/private-label/markets", name: { kind: "market", code: m.code }, listed: false,
  })),

  nav("/quality", "quality"),
  page("/quality/certifications", "/quality", "qualityCertifications"),
  page("/quality/laboratory", "/quality", "qualityLaboratory"),
  page("/quality/traceability", "/quality", "qualityTraceability"),
  page("/quality/documents", "/quality", "qualityDocuments"),

  nav("/maison", "maison"),
  page("/maison/history", "/maison", "maisonHistory"),
  page("/maison/groves-and-mill", "/maison", "maisonGroves"),

  nav("/contact", "contact"),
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
