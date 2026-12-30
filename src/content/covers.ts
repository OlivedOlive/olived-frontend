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
import tastingGlasses from "@/assets/images/quality/tasting-glasses.webp";
import oilVials from "@/assets/images/quality/oil-vials.webp";
import orzetaPetCaps from "@/assets/images/site/orzeta-pet-5l-cap.webp";
import orzetaTins from "@/assets/images/site/orzeta-tin-250ml.webp";
import orzetaTrio from "@/assets/images/site/orzeta-trio.webp";
import orzetaShelf from "@/assets/images/site/orzeta-shelf.webp";
import bulkVessel from "@/assets/images/bulk/bulk-vessel.webp";
import oilWeighing from "@/assets/images/quality/oil-weighing.webp";
import oilFlow from "@/assets/images/company/oil-flow.webp";
import roadTanker from "@/assets/images/bulk/road-tanker.webp";
import acidityTitration from "@/assets/images/quality/acidity-titration.webp";
import packedPallets from "@/assets/images/quality/packed-pallets.webp";
import bottling from "@/assets/images/company/bottling.webp";

const covers: Record<string, StaticImageData> = {
  "/bulk-olive-oil": storageTanks,
  "/bulk-olive-oil/extra-virgin": evooConventional,
  "/bulk-olive-oil/organic-extra-virgin": evooOrganic,
  "/bulk-olive-oil/formats": flexitank,
  "/bulk-olive-oil/how-to-buy": containerShip,

  "/packaged-products": groveCrates,
  "/packaged-products/tins": orzetaTins,
  "/packaged-products/pet": orzetaPetCaps,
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
  "/bulk-olive-oil/calculator": tanksAisle,

  "/solutions": fillingLine,
  "/global-export": exportPort,
  "/buyers/importers": exportPort,
  "/buyers/supermarkets": orzetaShelf,
  "/buyers/foodservice": groveCrates,
  "/buyers/food-manufacturers": storageTanks,
  "/buyers/organic": evooOrganic,
  "/buyers/hotels": orzetaTrio,
  "/buyers/cosmetics": oilVials,
  "/sample-box": tastingGlasses,
  "/guides": harvestArchive,
  "/guides/bulk-orzeta-or-private-label": oilFlow,
  "/guides/bulk-formats": roadTanker,
  "/guides/olive-oil-analysis": acidityTitration,
  "/guides/import-documents": packedPallets,
  "/guides/start-private-label": bottling,
  "/guides/olive-oil-hs-codes": exportPort,
  "/guides/incoterms-for-olive-oil": bulkVessel,
  "/glossary": olivesHands,
  "/quality/grade-checker": oilWeighing,
  "/quality/certificate-of-analysis": labAnalyst,
  "/bulk-olive-oil/container-planner": flexitank,
  "/private-label/label-checker": bottlingLine,
  "/private-label/logo-preview": orzetaTrio,
  "/solutions/packaging-finder": packedPallets,
  "/solutions/order-planner": harvestLadder,
  "/global-export/import-duties": containerShip,
  "/tunisian-olive-oil": groveRowsTunisia,
  "/questions": oliveLeaf,
  "/solutions/landed-cost": packedPallets,
  "/market-prices": groves,
  "/market-report": tanksHall,
  "/harvest-watch": harvestLadder,
  "/global-export/tunisia-or-spain-for-usa": containerShip,
  "/global-export/eu-quota-news": exportPort,
  "/private-label/white-label-or-private-label": bottling,
  "/solutions/shop-price": orzetaShelf,
  "/solutions/compare-offers": packedPallets,
  "/price-alert": groves,
  "/price-box": tanksHall,
  "/company-presentation": groveTerraces,
  "/book-a-call": groveAvenue,
  "/solutions/supply-planner": storageTanks,
  "/global-export/import-to-usa": exportPort,
  "/global-export/duty-free-quotas": bulkVessel,
  "/private-label/bottle-at-origin": bottling,
  "/private-label/organic": evooOrganic,
  "/quality/check-a-lot": lotSamples,
  "/private-label/eu-packaging-rules": fillingLine,
  "/bulk-olive-oil/purchase-specification": tankSampling,
  "/guides/olive-oil-grades-compared": labFlask,
  "/guides/tunisian-vs-spanish-olive-oil": groves,
  "/guides/chemlali-chetoui-picual": groveTerraces,

  "/quality/mineral-oil-moah": oilVials,
  "/quality/supplier-file": qualityInspection,
  "/quality/storage-and-shelf-life": storageTanks,
  "/quality/carbon-footprint": groveTerraces,
  "/guides/avoid-fake-olive-oil": tastingGlasses,
  "/solutions/reserve-your-oil": tanksHall,
  "/guides/safe-payment": packedPallets,
  "/solutions/taste-finder": tastingGlasses,
  "/global-export/import-to-china": containerShip,
  "/global-export/import-to-brazil": bulkVessel,
  "/global-export/import-to-uk": exportPort,
  "/global-export/import-to-canada": containerShip,
  "/global-export/import-to-japan": lotSamples,
  "/global-export/import-to-germany": packedPallets,
  "/global-export/import-to-saudi-arabia": exportPort,
  "/global-export/import-to-france": exportPort,
  "/global-export/import-to-italy": tanksHall,
  "/global-export/import-to-spain": bulkVessel,
  "/global-export/import-to-netherlands": containerShip,
  "/global-export/import-to-south-korea": lotSamples,
  "/global-export/import-to-uae": exportPort,
  "/maison/team": groveAvenue,
  "/tender": orzetaShelf,
  "/packaged-products/sales-kit": orzetaTrio,
  "/tunisian-olive-oil/data": groveRowsTunisia,
  "/maison/film": groveCrates,
  "/global-export/shipping-times": containerShip,
  "/my-olived": packedPallets,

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
