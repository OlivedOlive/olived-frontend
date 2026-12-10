/**
 * The photo of each page: its hero, and its tile wherever the page is linked from (section
 * indexes, "in this section"). One place, so a page looks the same everywhere it appears.
 * Product pages (grades, signatures) show their product instead; see the pages.
 */
import type { StaticImageData } from "next/image";
import bulkHarvest from "@/assets/images/bulk-olives-harvest.jpg";
import flexitank from "@/assets/images/format-flexitank.jpg";
import evooConventional from "@/assets/images/evoo-conventional.jpg";
import evooOrganic from "@/assets/images/evoo-organic.png";
import groves from "@/assets/images/groves-harvest.jpg";
import heritage from "@/assets/images/heritage.jpg";
import laboratory from "@/assets/images/laboratory.jpg";
import mill1 from "@/assets/images/mill-1.jpg";
import mill4 from "@/assets/images/mill-4.jpg";
import millennialTrees from "@/assets/images/millennial-trees.jpg";
import mill3 from "@/assets/images/mill-3.jpg";
import qualityHero from "@/assets/images/quality-hero.jpg";
import greenOlives from "@/assets/images/story/green-olives.webp";
import groveRows from "@/assets/images/story/grove-rows-tunisia.webp";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import oliveTreeSunset from "@/assets/images/story/olive-tree-sunset.webp";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import groveCrates from "@/assets/images/story/orzeta-grove-crates.webp";

const covers: Record<string, StaticImageData> = {
  "/bulk-olive-oil": bulkHarvest,
  "/bulk-olive-oil/extra-virgin": evooConventional,
  "/bulk-olive-oil/organic-extra-virgin": evooOrganic,
  "/bulk-olive-oil/formats": flexitank,
  "/bulk-olive-oil/how-to-buy": greenOlives,

  "/packaged-products": groveCrates,
  "/packaged-products/distributors": harvestLadder,

  "/private-label": oliveTreeSunset,
  "/private-label/how-it-works": oliveTreeSunset,
  "/private-label/packaging": mill4,
  "/private-label/label-design": olivesHandCrate,
  "/private-label/markets": oliveBranchSea,

  "/quality": qualityHero,
  "/quality/certifications": mill3,
  "/quality/laboratory": laboratory,
  "/quality/traceability": groveCrates,
  "/quality/documents": mill1,

  "/maison": groves,
  "/maison/history": heritage,
  "/maison/groves-and-mill": groveRows,

  "/contact": millennialTrees,
};

/** The page's photo; pages without their own take the nearest section's. */
export function coverOf(path: string): StaticImageData {
  for (let p = path; p; p = p.slice(0, p.lastIndexOf("/"))) {
    if (covers[p]) return covers[p];
  }
  return groves;
}
