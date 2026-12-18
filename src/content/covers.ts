/**
 * The photo of each page: its hero, and its tile wherever the page is linked from (section
 * indexes, "in this section"). One place, so a page looks the same everywhere it appears.
 * Product pages (grades, signatures) show their product instead; see the pages.
 */
import bottlingLine from "@/assets/images/site/bottling-line.webp";
import containerShip from "@/assets/images/site/container-ship.webp";
import exportPort from "@/assets/images/site/export-port.webp";
import fillingLine from "@/assets/images/site/filling-line.webp";
import groveAvenue from "@/assets/images/site/grove-avenue.webp";
import leafShadow from "@/assets/images/site/leaf-shadow.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import oliveLeaf from "@/assets/images/site/olive-leaf.webp";
import storageTanks from "@/assets/images/site/storage-tanks.webp";
import type { StaticImageData } from "next/image";
import flexitank from "@/assets/images/format-flexitank.jpg";
import evooConventional from "@/assets/images/evoo-conventional.jpg";
import evooOrganic from "@/assets/images/evoo-organic.png";
import groves from "@/assets/images/groves-harvest.jpg";
import labAnalyst from "@/assets/images/quality/lab-analyst.webp";
import labFlask from "@/assets/images/quality/lab-flask.webp";
import qualityInspection from "@/assets/images/quality/quality-inspection.webp";
import lotSamples from "@/assets/images/quality/lot-samples.webp";
import tankSampling from "@/assets/images/quality/tank-sampling.webp";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import groveTerraces from "@/assets/images/company/grove-terraces.webp";
import olivesHands from "@/assets/images/company/olives-hands.webp";
import harvestArchive from "@/assets/images/site/harvest-archive.webp";
import groveRowsTunisia from "@/assets/images/story/grove-rows-tunisia.webp";
import oilPour from "@/assets/images/company/oil-pour.webp";
import tanksAisle from "@/assets/images/company/tanks-aisle.webp";
import tanksHall from "@/assets/images/company/tanks-hall.webp";
import groveCrates from "@/assets/images/story/orzeta-grove-crates.webp";

const covers: Record<string, StaticImageData> = {
  "/bulk-olive-oil": storageTanks,
  "/bulk-olive-oil/extra-virgin": evooConventional,
  "/bulk-olive-oil/organic-extra-virgin": evooOrganic,
  "/bulk-olive-oil/formats": flexitank,
  "/bulk-olive-oil/how-to-buy": containerShip,

  "/packaged-products": groveCrates,
  "/packaged-products/distributors": harvestLadder,

  "/private-label": bottlingLine,
  "/private-label/how-it-works": fillingLine,
  "/private-label/packaging": oliveLeaf,
  "/private-label/label-design": leafShadow,
  "/private-label/markets": exportPort,

  "/quality": labAnalyst,
  "/quality/certifications": qualityInspection,
  "/quality/laboratory": labFlask,
  "/quality/traceability": tankSampling,
  "/quality/documents": lotSamples,
  "/quality/trust-centre": millDecanters,
  "/bulk-olive-oil/calculator": containerShip,

  "/solutions": fillingLine,
  "/global-export": exportPort,
  "/buyers/importers": exportPort,
  "/buyers/supermarkets": bottlingLine,
  "/buyers/foodservice": groveCrates,
  "/buyers/food-manufacturers": storageTanks,
  "/buyers/organic": evooOrganic,

  "/maison": groveTerraces,
  "/maison#figures": tanksAisle,
  "/maison#story": harvestArchive,
  "/maison#groves": groveRowsTunisia,
  "/maison#request": oilPour,
  "/maison/history": olivesHands,
  "/maison/groves-and-mill": tanksHall,

  "/contact": groveAvenue,
};

/** The photo of a page or of a section of it ("/maison#story"); without its own, the nearest one above. */
export function coverOf(address: string): StaticImageData {
  if (covers[address]) return covers[address];
  for (let p = address.split("#")[0]!; p; p = p.slice(0, p.lastIndexOf("/"))) {
    if (covers[p]) return covers[p];
  }
  return groves;
}
