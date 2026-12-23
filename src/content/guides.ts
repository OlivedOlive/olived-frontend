import type { StaticImageData } from "next/image";
import ibcTote from "@/assets/images/bulk/ibc-tote.webp";
import oilPour from "@/assets/images/company/oil-pour.webp";
import gasChromatograph from "@/assets/images/quality/gas-chromatograph.webp";
import exportPort from "@/assets/images/site/export-port.webp";
import flexitank from "@/assets/images/bulk/flexitank.webp";
import shipAtSea from "@/assets/images/quality/container-ship-sea.webp";
import fillingLine from "@/assets/images/site/filling-line.webp";
import tastingGlasses from "@/assets/images/quality/tasting-glasses.webp";
import groveRows from "@/assets/images/story/grove-rows-tunisia.webp";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import { SPAIN, TUNISIA, VARIETY_SOURCES } from "@/content/buyer-tools";
import { IOC_STANDARD } from "@/content/ioc-limits";

type Source = { readonly name: string; readonly url: string };

/**
 * The buyer guides: short answers to the questions buyers ask most. Each names its copy
 * (copy.guides.items[key]), the catalogue data it shows, and the pages it sends the buyer on to.
 */
export const guides = [
  { slug: "bulk-orzeta-or-private-label", key: "choose", photo: oilPour, data: "offers", next: ["/solutions", "/sample-box", "/contact"] },
  { slug: "bulk-formats", key: "formats", photo: ibcTote, data: "formats", next: ["/bulk-olive-oil/formats", "/bulk-olive-oil/calculator", "/bulk-olive-oil/how-to-buy"] },
  { slug: "olive-oil-analysis", key: "analysis", photo: gasChromatograph, data: "limits", next: ["/quality/laboratory", "/quality/documents", "/sample-box"] },
  { slug: "import-documents", key: "documents", photo: exportPort, data: "documents", next: ["/quality/documents", "/global-export", "/private-label/markets"] },
  { slug: "start-private-label", key: "privateLabel", photo: fillingLine, data: "steps", next: ["/private-label", "/private-label/label-design", "/private-label/packaging"] },
  { slug: "olive-oil-hs-codes", key: "hsCodes", photo: shipAtSea, data: "hs", next: ["/guides/import-documents", "/global-export", "/quality/documents"] },
  { slug: "incoterms-for-olive-oil", key: "incoterms", photo: flexitank, data: "incoterms", next: ["/bulk-olive-oil/how-to-buy", "/bulk-olive-oil/calculator", "/guides/bulk-formats"] },
  { slug: "olive-oil-grades-compared", key: "grades", photo: tastingGlasses, data: "compare", sources: [IOC_STANDARD], next: ["/quality/grade-checker", "/quality/certificate-of-analysis", "/guides/olive-oil-analysis"] },
  { slug: "tunisian-vs-spanish-olive-oil", key: "origins", photo: groveRows, data: "compare", sources: [TUNISIA.source, SPAIN.source, VARIETY_SOURCES[0], VARIETY_SOURCES[2]], next: ["/tunisian-olive-oil", "/guides/chemlali-chetoui-picual", "/sample-box"] },
  { slug: "chemlali-chetoui-picual", key: "varieties", photo: olivesHandCrate, data: "compare", sources: VARIETY_SOURCES, next: ["/tunisian-olive-oil", "/guides/tunisian-vs-spanish-olive-oil", "/sample-box"] },
] as const satisfies readonly {
  slug: string;
  key: "choose" | "formats" | "analysis" | "documents" | "privateLabel" | "hsCodes" | "incoterms" | "grades" | "origins" | "varieties";
  /** The photo beside the three answers (the hero shows the page cover, content/covers.ts). */
  photo: StaticImageData;
  data: "offers" | "formats" | "limits" | "documents" | "steps" | "hs" | "incoterms" | "compare";
  /** The official sources of a comparison guide, linked under its table. */
  sources?: readonly Source[];
  next: readonly string[];
}[];

export const guideBySlug = (slug: string) => guides.find((g) => g.slug === slug);
