/**
 * Facts behind the trade pages: the US import page, the duty-free quotas, the bottling comparison,
 * the organic label page and the EU packaging rules. Only numbers, dates and links live here, each
 * with its source, all read on CHECKED_ON. To be checked by OLIVED management once a year, in January.
 */
export const CHECKED_ON = "2026-12-22";

/** Tunisian exports to the USA, January–August 2026 (Olimerca figures in the Certified Origins report, 28 October 2026). */
export const USA = {
  exportsTonnes: 95_321,
  growth: 45.4,
  bottledGrowth: 50,
  source: { name: "Certified Origins · Olive Oil Market Report, October 2026", url: "https://certifiedorigins.com/olive-oil-market-report-oct-2026/" },
  /** 91 FR 47318: the 60 economies are listed by name; Tunisia and heading 1509 do not appear in the notice. */
  dutyNotice: { name: "Federal Register · 91 FR 47318, 28 July 2026", url: "https://www.govinfo.gov/content/pkg/FR-2026-07-28/pdf/2026-15181.pdf" },
  tariff: { name: "Harmonized Tariff Schedule (USITC)", url: "https://hts.usitc.gov/search?query=1509.20" },
  /** The official page of each step, in the order of copy.usaImport.steps. */
  steps: [
    { name: "FDA · Food facility registration", url: "https://www.fda.gov/food/guidance-regulation-food-and-dietary-supplements/registration-food-facilities-and-other-submissions" },
    { name: "FDA · FSVP", url: "https://www.fda.gov/food/food-safety-modernization-act-fsma/fsma-final-rule-foreign-supplier-verification-programs-fsvp-importers-food-humans-and-animals" },
    { name: "21 CFR 1.279", url: "https://www.ecfr.gov/current/title-21/section-1.279" },
    { name: "CBP · Marking of country of origin", url: "https://www.cbp.gov/trade/rulings/informed-compliance-publications/marking-country-origin-us-imports" },
    { name: "FDA · Food Labeling Guide", url: "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-food-labeling-guide" },
    { name: "7 CFR 205.273", url: "https://www.ecfr.gov/current/title-7/section-205.273" },
  ],
} as const;

/** EU quota 09.4032: requests for 2026 and the coefficient, from the Commission's allocation table of 22 January 2026. */
export const EU_QUOTA = {
  tonnes: 56_700,
  asked: 5_529_850,
  sources: [
    { name: "Regulation (EU) 2020/761, Annex V", url: "https://eur-lex.europa.eu/eli/reg_impl/2020/761/oj/eng" },
    { name: "European Commission · Tunisian quota", url: "https://agriculture.ec.europa.eu/data-and-analysis/markets/price-data/price-monitoring-sector/olive-oil_en" },
  ],
} as const;

/** UK quota 05.4032: kilograms available in each 2026 notice that was read, by month of application. */
export const UK_QUOTA = {
  left: [
    { month: 2, kg: 6_994_834 },
    { month: 3, kg: 6_683_834 },
    { month: 4, kg: 6_683_834 },
    { month: 6, kg: 6_081_084 },
    { month: 7, kg: 5_679_084 },
    { month: 8, kg: 5_677_084 },
    { month: 9, kg: 5_277_084 },
  ],
  sources: [
    { name: "GOV.UK · Notice to Traders 68/26", url: "https://www.gov.uk/guidance/notice-to-traders-6826-imports-of-olive-oil-from-tunisia-under-statutory-instrument-2020-no-1432" },
  ],
} as const;

/** Share of bottled oil in Tunisian exports, first ten months of 2025/26 (ONAGRI, reported on 17 November 2026). */
export const BOTTLED = {
  volume: 14.5,
  value: 19.3,
  organicVolume: 6.3,
  source: { name: "ONAGRI · African Manager, 17 November 2026", url: "https://en.africanmanager.com/tunisian-olive-oil-breaking-free-from-bulk-exports/" },
} as const;

/** Regulation (EU) 2025/40: articles 5 to 7, 12, 15 and 18. The dates follow the order of copy.packagingRules.dates. */
export const PACKAGING = {
  dates: ["2026-08-12", "2028-08-12", "2030-01-01"],
  sources: [
    { name: "Regulation (EU) 2025/40", url: "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng" },
    { name: "European Commission · Packaging waste", url: "https://environment.ec.europa.eu/topics/waste-and-recycling/packaging-waste_en" },
  ],
} as const;

/** Bottle and tin sizes of the cost calculators, in millilitres. */
export const UNIT_SIZES = [250, 500, 750, 1000, 3000, 5000] as const;
export const CURRENCIES = ["EUR", "USD", "GBP"] as const;
export type Currency = (typeof CURRENCIES)[number];

export type PriceBasis = "exw" | "fob" | "cif";
export type LandedInput = {
  basis: PriceBasis; price: number; quantity: number; origin: number; freight: number; insurance: number;
  duty: number; dutyKg: number; dutyOn: "cif" | "fob"; fees: number; delivery: number; vat: number;
};
export type LandedPart = "goods" | "origin" | "freight" | "insurance" | "duty" | "fees" | "delivery";

/** The cost at the buyer's door. Costs already inside the price (by its delivery term) are left out. */
export function landedCost(i: LandedInput) {
  const goods = i.price * i.quantity;
  const origin = i.basis === "exw" ? i.origin : 0;
  const freight = i.basis === "cif" ? 0 : i.freight;
  const insurance = i.basis === "cif" ? 0 : (goods + origin) * (i.insurance / 100);
  const dutyBase = goods + origin + (i.dutyOn === "cif" ? freight + insurance : 0);
  const duty = dutyBase * (i.duty / 100) + i.dutyKg * i.quantity;
  const parts: Record<LandedPart, number> = { goods, origin, freight, insurance, duty, fees: i.fees, delivery: i.delivery };
  const total = Object.values(parts).reduce((sum, v) => sum + v, 0);
  return { parts, total, perKg: i.quantity ? total / i.quantity : 0, withVat: total * (1 + i.vat / 100) };
}

export type OfferUnit = "kg" | "litre" | "tonne" | "bottle";
/** "door": delivered to the buyer, with the duty and the clearance still to pay (DAP). */
export type OfferTerm = PriceBasis | "door";
export type OfferInput = Omit<LandedInput, "basis" | "quantity" | "vat"> & { unit: OfferUnit; ml: number; term: OfferTerm };

/** One supplier's offer for a quantity in kg, whatever its unit and its delivery term. `density` is the oil's, in kg per litre. */
export function offerCost({ unit, ml, term, ...offer }: OfferInput, quantity: number, density: number) {
  const kg = { kg: 1, litre: density, tonne: 1000, bottle: (ml / 1000) * density }[unit];
  const cost = landedCost({
    ...offer, quantity, vat: 0, price: offer.price / kg,
    basis: term === "door" ? "cif" : term, delivery: term === "door" ? 0 : offer.delivery,
  });
  return { total: cost.total, goods: cost.parts.goods, extra: cost.total - cost.parts.goods, perKg: cost.perKg, perLitre: cost.perKg * density };
}

export type BottlingInput = {
  ml: number; bottles: number; oilKg: number; pack: number; fill: number; loss: number; homeFreight: number;
  finished: number; thereFreight: number; duty: number; homeDuty: number;
};

/** The cost of one bottle, both ways. `density` is the oil's, in kg per litre. */
export function compareBottling(i: BottlingInput, density: number) {
  const kg = ((i.ml / 1000) * density) / (1 - Math.min(i.loss, 90) / 100);
  const share = (total: number) => (i.bottles ? total / i.bottles : 0);
  const home = (kg * i.oilKg + share(i.homeFreight)) * (1 + i.homeDuty / 100) + i.pack + i.fill;
  const there = (i.finished + share(i.thereFreight)) * (1 + i.duty / 100);
  return { home, there, difference: there - home };
}

/** The European Court of Auditors' report on olive oil controls, as reported by The Brussels Times. */
export const AUDIT_SOURCE = { name: "The Brussels Times · EU auditors on olive oil controls", url: "https://www.brusselstimes.com/1922299/eu-auditors-reveal-gaps-in-olive-oil-control-system-vulnerable-to-fraud" } as const;
