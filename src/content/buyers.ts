/**
 * The buyer pages: one per kind of buyer. Each names its copy (copy.buyers[key]), the enquiry type
 * its form opens with, and the existing pages it sends the buyer on to.
 */
import type { CopyRouteKey } from "@/lib/routes";

export const buyerSegments = [
  { slug: "importers", key: "importers", route: "buyersImporters", interest: "bulk", next: ["/bulk-olive-oil", "/bulk-olive-oil/formats", "/packaged-products/distributors", "/quality/documents"] },
  { slug: "supermarkets", key: "retail", route: "buyersRetail", interest: "privateLabel", next: ["/private-label", "/private-label/label-design", "/private-label/markets", "/packaged-products"] },
  { slug: "foodservice", key: "foodservice", route: "buyersFoodservice", interest: "packaged", next: ["/packaged-products", "/private-label/packaging", "/bulk-olive-oil/how-to-buy", "/quality/laboratory"] },
  { slug: "food-manufacturers", key: "industry", route: "buyersIndustry", interest: "bulk", next: ["/bulk-olive-oil", "/bulk-olive-oil/calculator", "/quality/laboratory", "/quality/trust-centre"] },
  { slug: "organic", key: "organic", route: "buyersOrganic", interest: "bulk", next: ["/bulk-olive-oil/organic-extra-virgin", "/quality/certifications", "/private-label", "/packaged-products"] },
  { slug: "hotels", key: "hotels", route: "buyersHotels", interest: "packaged", next: ["/packaged-products", "/private-label/packaging", "/sample-box", "/private-label"] },
  { slug: "cosmetics", key: "cosmetics", route: "buyersCosmetics", interest: "bulk", next: ["/bulk-olive-oil", "/bulk-olive-oil/formats", "/quality/laboratory", "/guides/olive-oil-analysis"] },
] as const satisfies readonly {
  slug: string;
  key: "importers" | "retail" | "foodservice" | "industry" | "organic" | "hotels" | "cosmetics";
  route: CopyRouteKey;
  interest: "bulk" | "packaged" | "privateLabel" | "distributor";
  next: readonly string[];
}[];

export const buyerSegmentBySlug = (slug: string) => buyerSegments.find((s) => s.slug === slug);
