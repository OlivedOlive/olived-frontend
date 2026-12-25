/**
 * The OLIVED catalogue: the facts every page is built from, written once.
 *
 * Only language-neutral facts live here (slugs, numbers, limits, codes, images). The words
 * around them come from the dictionaries (src/i18n/dictionaries) and the site copy
 * (src/content/copy), so a figure changed here changes on every page, in every language,
 * in the structured data and in the sitemap at the same time.
 */
import type { StaticImageData } from "next/image";
import barrels from "@/assets/images/bulk/barrels.webp";
import bulkVessel from "@/assets/images/bulk/bulk-vessel.webp";
import cartonTotes from "@/assets/images/bulk/carton-totes.webp";
import flexitank from "@/assets/images/bulk/flexitank.webp";
import ibcTote from "@/assets/images/bulk/ibc-tote.webp";
import roadTanker from "@/assets/images/bulk/road-tanker.webp";
import evooOrganic from "@/assets/images/evoo-organic.png";
import evoo from "@/assets/images/evoo-conventional.jpg";
import laboratory from "@/assets/images/laboratory.jpg";
import millennialTrees from "@/assets/images/millennial-trees.jpg";
import groveRows from "@/assets/images/story/grove-rows-tunisia.webp";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import { orzetaBottles } from "@/components/OrzetaBottles";

/** `enquiry` below is the English name of a product in the enquiries the sales team receives. */

/** Company figures, as stated across the site. */
export const figures = {
  founded: 1916,
  exportingSince: 2006,
  hectares: 1500,
  tonnesPerYear: 3000,
  extractionTonnesPerDay: 180,
  storageTonnes: 900,
  maxMillingCelsius: 27,
  countries: 40,
  clients: 150,
  generations: 4,
} as const;

// --- Bulk grades ----------------------------------------------------------------------------------

/**
 * Limits of the extra virgin category in the IOC trade standard (COI/T.15/NC No 3). They define
 * the grade; each lot's measured values are on its certificate of analysis.
 */
export const EVOO_LIMITS = [
  { key: "acidity", limit: "≤ 0.80", unit: "%" },
  { key: "peroxide", limit: "≤ 20", unit: "meq O₂/kg" },
  { key: "k232", limit: "≤ 2.50", unit: "" },
  { key: "k268", limit: "≤ 0.22", unit: "" },
  { key: "deltaK", limit: "≤ 0.01", unit: "" },
  { key: "ethylEsters", limit: "≤ 35", unit: "mg/kg" },
  { key: "defects", limit: "= 0", unit: "" },
  { key: "fruity", limit: "> 0", unit: "" },
] as const;
export type LimitKey = (typeof EVOO_LIMITS)[number]["key"];

export const grades = [
  { slug: "extra-virgin", key: "conventional", enquiry: "Bulk, conventional EVOO", image: evoo, organic: false, certifications: ["ioc"] },
  { slug: "organic-extra-virgin", key: "organic", enquiry: "Bulk, organic EVOO", image: evooOrganic, organic: true, certifications: ["ioc", "euOrganic", "usdaOrganic"] },
] as const satisfies readonly { slug: string; key: "conventional" | "organic"; enquiry: string; image: StaticImageData; organic: boolean; certifications: readonly string[] }[];
export type Grade = (typeof grades)[number];

/**
 * Bulk shipment formats, in the order of the dictionary's bulk.formats.items. `enquiry` is the
 * value the enquiry form sends to the backend (always English, for the sales team).
 */
export const bulkFormats = [
  { id: "carton-totes", enquiry: "Carton Totes", photo: cartonTotes },
  { id: "barrels", enquiry: "Food-Grade Drums", photo: barrels },
  { id: "ibc", enquiry: "IBC 1000L", photo: ibcTote },
  { id: "flexitank", enquiry: "Flexitank", photo: flexitank },
  { id: "road-tanker", enquiry: "Road Tanker", photo: roadTanker },
  { id: "bulk-vessel", enquiry: "Bulk Shipment", photo: bulkVessel },
] as const;

// --- ORZETA ---------------------------------------------------------------------------------------

/** The three ORZETA Signatures, in the order of the dictionary's range rows. */
export const signatures = [
  { slug: "sun", key: "sun", enquiry: "ORZETA Sun", image: orzetaBottles.sun, organic: false },
  { slug: "grove", key: "grove", enquiry: "ORZETA Grove", image: orzetaBottles.grove, organic: false },
  { slug: "organic", key: "organic", enquiry: "ORZETA Organic", image: orzetaBottles.organic, organic: true },
] as const;
export type Signature = (typeof signatures)[number];

/** Retail packaging, shared by ORZETA and private label. Sizes in millilitres. */
export const packaging = [
  { id: "glass", shapes: [{ name: "Marasca", sizes: [250, 500, 750, 1000] }, { name: "Dorica", sizes: [250, 500, 750] }], cases: "6 · 12 · 24" },
  { id: "pet", shapes: [{ name: "PET", sizes: [1000, 3000, 5000] }], cases: "6 (1 L) · 2 (3 L, 5 L)" },
  { id: "tin", shapes: [{ name: "Tin", sizes: [250, 500, 750, 1000, 2000, 3000, 5000] }], cases: "6 (1 L) · 2 (3 L, 5 L)" },
] as const;

/** "750 ml", "1 L", "5 L". */
export const formatSize = (ml: number) => (ml >= 1000 ? `${ml / 1000} L` : `${ml} ml`);

// --- Quality --------------------------------------------------------------------------------------

/** Certifications and the bodies behind them. Names are proper nouns and stay untranslated. */
export const certifications = [
  { id: "ioc", name: "International Olive Council (IOC)", url: "https://www.internationaloliveoil.org/" },
  { id: "onh", name: "Office National de l'Huile (ONH)", url: "http://www.onh.com.tn/" },
  { id: "euOrganic", name: "EU Organic", url: "https://agriculture.ec.europa.eu/farming/organic-farming_en" },
  { id: "usdaOrganic", name: "USDA Organic (NOP)", url: "https://www.ams.usda.gov/about-ams/programs-offices/national-organic-program" },
  { id: "iso22000", name: "ISO 22000", url: "https://www.iso.org/standard/65464.html" },
  { id: "bio", name: "Bio / Organic", url: null },
  { id: "halal", name: "Halal", url: null },
] as const;
export type CertificationId = (typeof certifications)[number]["id"];

/** Independent laboratories OLIVED works with. */
export const laboratories = [
  { id: "sgs", name: "SGS", url: "https://www.sgs.com/" },
  { id: "olea", name: "Oléa Conseil", url: null },
  { id: "tts", name: "TTS Monastir", url: null },
] as const;

// --- Private label markets ------------------------------------------------------------------------

/**
 * Markets with a label template in OLIVED Studio (olived-backend markets/templates.ts). Country
 * and language names come from Intl.DisplayNames, so they are translated for free.
 * `extra` lists the label fields a market adds to the common ones; `draft` templates have no
 * supplied artwork yet and must be checked with the importer.
 */
export type MarketExtra = "category" | "frenchName" | "arabicName" | "productionDate" | "eacMark" | "foodType" | "gluten"
  // Only in the label checker (label-countries.ts)
  | "eac" | "plantNumber" | "vegetarian" | "maxPrice" | "halal" | "frontLabel" | "regNumber";
export type Market = {
  code: string;
  region: "europe" | "americas" | "gulf" | "asia" | "oceania";
  languages: string[];
  rules: string;
  source: string | null;
  extra: MarketExtra[];
  draft?: boolean;
};

const EU_RULES = "Regulation (EU) 2022/2104 · Regulation (EU) No 1169/2011";
const EU_SOURCE = "https://eur-lex.europa.eu/eli/reg_del/2022/2104/oj";
const GULF_RULES = "GSO 9 · Labelling of prepackaged foods";
const GULF_SOURCE = "https://dgsm.gso.org.sa/store/standards/GSO:810825?lang=en";
const eu = (code: string, languages: string[], draft = true): Market => ({
  code, region: "europe", languages, rules: EU_RULES, source: EU_SOURCE, extra: ["category"], draft,
});
const gulf = (code: string, draft = false): Market => ({
  code, region: "gulf", languages: ["ar", "en"], rules: GULF_RULES, source: GULF_SOURCE, extra: ["arabicName", "productionDate"], draft,
});

export const markets: Market[] = [
  eu("FR", ["fr", "en"], false),
  eu("DE", ["de", "en"], false),
  eu("ES", ["es", "en"]),
  eu("IT", ["it", "en"]),
  eu("PT", ["pt", "en"]),
  eu("NL", ["nl", "en"]),
  eu("BE", ["fr", "nl"]),
  eu("AT", ["de", "en"]),
  { code: "GB", region: "europe", languages: ["en"], rules: "UK olive oil marketing standards", source: "https://www.gov.uk/guidance/olive-oil-regulations-and-inspections", extra: ["category"] },
  { code: "CH", region: "europe", languages: ["de", "fr", "it"], rules: "FDHA Ordinance on food information (LIV / OIDAl)", source: "https://www.fedlex.admin.ch/eli/cc/2017/158/de", extra: [], draft: true },
  { code: "TR", region: "europe", languages: ["tr"], rules: "Turkish Food Codex · Labelling and consumer information regulation", source: "https://www.resmigazete.gov.tr/eskiler/2017/01/20170126M1-6.htm", extra: [], draft: true },
  { code: "RU", region: "europe", languages: ["ru"], rules: "EAEU TR TS 022/2011", source: null, extra: ["productionDate", "eacMark"] },
  { code: "US", region: "americas", languages: ["en"], rules: "FDA Food Labeling Guide · CBP country-of-origin marking", source: "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-food-labeling-guide", extra: [] },
  { code: "CA", region: "americas", languages: ["en", "fr"], rules: "Safe Food for Canadians Regulations · CFIA labelling", source: "https://inspection.canada.ca/en/food-labels/labelling/industry/fats-and-oils", extra: ["frenchName"] },
  { code: "BR", region: "americas", languages: ["pt"], rules: "ANVISA RDC 727/2022 · RDC 429/2020 · MAPA IN 1/2012", source: "https://www.gov.br/anvisa/pt-br/assuntos/alimentos/rotulagem", extra: ["gluten"], draft: true },
  gulf("SA"),
  gulf("AE"),
  gulf("KW"),
  gulf("QA"),
  gulf("OM", true),
  gulf("BH", true),
  { code: "JP", region: "asia", languages: ["ja"], rules: "Food Labeling Standards (Consumer Affairs Agency)", source: "https://www.caa.go.jp/en/policy/food_labeling/", extra: [] },
  { code: "KR", region: "asia", languages: ["ko"], rules: "MFDS food labelling standards", source: null, extra: ["foodType"], draft: true },
  { code: "TW", region: "asia", languages: ["zh-Hant"], rules: "Act Governing Food Safety and Sanitation", source: null, extra: [] },
  { code: "AU", region: "oceania", languages: ["en"], rules: "Food Standards Code · Country of Origin Food Labelling Information Standard 2016", source: "https://www.foodstandards.gov.au/consumer/labelling", extra: [], draft: true },
];

/** The label fields every market asks for, in the order the Studio lists them. */
export const commonLabelFields = [
  "brand", "designation", "origin", "netQuantity", "ingredients", "storage", "producer", "bestBefore", "lot", "importer", "nutrition",
] as const;

export const marketSlug = (code: string) => code.toLowerCase();

/** The address of each country's export page, from its English name (/global-export/germany). */
const EXPORT_SLUGS: Record<string, string> = {
  FR: "france", DE: "germany", ES: "spain", IT: "italy", PT: "portugal", NL: "netherlands", BE: "belgium", AT: "austria",
  GB: "united-kingdom", CH: "switzerland", TR: "turkiye", RU: "russia", US: "united-states", CA: "canada", BR: "brazil",
  SA: "saudi-arabia", AE: "united-arab-emirates", KW: "kuwait", QA: "qatar", OM: "oman", BH: "bahrain",
  JP: "japan", KR: "south-korea", TW: "taiwan", AU: "australia",
};
export const exportSlug = (code: string) => EXPORT_SLUGS[code] ?? marketSlug(code);
export const marketByExportSlug = (slug: string) => markets.find((m) => exportSlug(m.code) === slug);

/**
 * The import note on each export page (copy.leads.country.imports) and the official page it was
 * checked against. General information only: the team should recheck it each year.
 */
export type ImportNote = "eu" | "gb" | "ch" | "tr" | "ru" | "us" | "ca" | "br" | "gulf" | "jp" | "kr" | "tw" | "au";
const IMPORT_SOURCES: Record<ImportNote, string | null> = {
  eu: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32006R1918",
  gb: "https://www.gov.uk/guidance/summary-of-the-uk-tunisia-association-agreement",
  ch: "https://www.blw.admin.ch/en/free-trade-agreements",
  tr: null,
  ru: "https://eec.eaeunion.org/comission/department/deptexreg/tr/",
  us: "https://www.ams.usda.gov/rules-regulations/strengthening-organic-enforcement",
  ca: "https://inspection.canada.ca/en/food-licences",
  br: "https://www.gov.br/agricultura/pt-br",
  gulf: "https://www.sfda.gov.sa/en/imported-food",
  jp: "https://www.mhlw.go.jp/english/topics/importedfoods/index.html",
  kr: "https://www.mfds.go.kr/eng/wpge/m_11/de011002l001.do",
  tw: "https://www.fda.gov.tw/ENG/",
  au: "https://www.agriculture.gov.au/biosecurity-trade/import/goods/food/type/plant-oil",
};
export function importNoteOf(market: Market): { key: ImportNote; source: string | null } {
  const own: Partial<Record<string, ImportNote>> = { GB: "gb", CH: "ch", TR: "tr", RU: "ru", US: "us", CA: "ca", BR: "br", JP: "jp", KR: "kr", TW: "tw", AU: "au" };
  const key = own[market.code] ?? (market.region === "gulf" ? "gulf" : "eu");
  return { key, source: IMPORT_SOURCES[key] };
}

/**
 * The harvest season of the yearly buyer report. Change it each autumn; while `ready` is false the
 * page says the report is being prepared (the PDF itself is written and sent by the OLIVED team).
 */
export const harvestReport = { season: "2026/27", ready: false } as const;

/**
 * The trade fairs on the fair page. No dates or stand numbers here: the team confirms them to each
 * buyer who books. To be confirmed by OLIVED management before the page is announced.
 */
export const tradeFairs = [
  { key: "sial", name: "SIAL Paris", city: "paris", country: "FR", rhythm: "everyTwoYears", site: "https://www.sialparis.com/" },
  { key: "anuga", name: "Anuga", city: "cologne", country: "DE", rhythm: "everyTwoYears", site: "https://www.anuga.com/" },
  { key: "gulfood", name: "Gulfood", city: "dubai", country: "AE", rhythm: "everyYear", site: "https://www.gulfood.com/" },
] as const;
export const marketBySlug = (slug: string) => markets.find((m) => marketSlug(m.code) === slug);

// --- Photography used on the section pages ----------------------------------------------------------

export const photos = { bulkVessel, laboratory, millennialTrees, groveRows, harvestLadder, olivesHandCrate, evoo };
