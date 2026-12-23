/**
 * Facts behind the market news pages: the US duty by origin, the harvest forecasts and the news of the
 * EU quota. Only numbers, dates and links live here, each with its source, all read on NEWS_CHECKED_ON.
 * To be checked again by OLIVED: the harvest in January and March, the quota in January.
 */
export const NEWS_CHECKED_ON = "2026-12-23";

// --- US duty by origin ----------------------------------------------------------------------------------

/** The origins the calculator compares with Tunisia. */
export const US_ORIGINS = ["ES", "IT", "GR", "PT", "TR"] as const;
export type UsOrigin = (typeof US_ORIGINS)[number];
export type UsPack = "small" | "large";
/** The normal duty of code 1509.20 in dollars per kg: packs under 18 kg (their weight counts too), and larger ones. */
export const US_BASE_DUTY: Record<UsPack, number> = { small: 0.05, large: 0.034 };
/**
 * 91 FR 47318, in force since 24 July 2026. European Union: 10% with the normal duty inside. Türkiye: 12.5%
 * on top of it. Tunisia is not one of the 60 economies, and heading 1509 is in none of the exemption lists.
 */
const EU_TOTAL = 0.1;
const TURKIYE_EXTRA = 0.125;

/** The US duty on one kg of oil worth `value` dollars. */
export function usDuty(origin: UsOrigin | "TN", value: number, pack: UsPack) {
  const base = US_BASE_DUTY[pack];
  if (origin === "TN") return base;
  return origin === "TR" ? base + value * TURKIYE_EXTRA : Math.max(base, value * EU_TOTAL);
}

/** The price per kg at which oil from `origin` costs the same as `cost`, duty and freight included; 0 when no price does. */
export function usMatch(origin: UsOrigin, cost: number, freight: number, pack: UsPack) {
  const left = cost - freight;
  const base = US_BASE_DUTY[pack];
  const price = origin === "TR" ? (left - base) / (1 + TURKIYE_EXTRA) : Math.min(left / (1 + EU_TOTAL), left - base);
  return Math.max(0, price);
}

export const US_DUTY_SOURCES = [
  { name: "Federal Register · 91 FR 47318, 28 July 2026", url: "https://www.govinfo.gov/content/pkg/FR-2026-07-28/pdf/2026-15181.pdf" },
  { name: "Harmonized Tariff Schedule (USITC) · 1509.20", url: "https://hts.usitc.gov/search?query=1509.20" },
] as const;

// --- Harvest forecasts ----------------------------------------------------------------------------------

/**
 * Thousand tonnes, without pomace oil: International Olive Council, declarations of its member states, in the
 * European Commission's "Market situation in the olive oil and table olives sectors" of 26 November 2026.
 * `before` is the estimate for the last season, `now` the forecast.
 */
export const HARVEST = {
  season: "2026/27",
  lastSeason: "2025/26",
  countries: [
    { code: "ES", before: 1306, now: 1603 },
    { code: "TR", before: 290, now: 520 },
    { code: "TN", before: 450, now: 304 },
    { code: "GR", before: 231, now: 300 },
    { code: "IT", before: 325, now: 280 },
    { code: "PT", before: 175, now: 195 },
    { code: "MA", before: 200, now: 190 },
    { code: "SY", before: 95, now: 95 },
  ],
  /** Tunisia, 2026/27: the forecast of each source, in thousand tonnes. */
  tunisia: [
    { name: "International Olive Council", when: "2026-11", tonnes: 304 },
    { name: "Banque Centrale de Tunisie", when: "2026-10", tonnes: 300 },
    { name: "USDA FAS", when: "2026-03", tonnes: 250 },
  ],
  sources: [
    { name: "European Commission · Market situation, 26 November 2026 (PDF)", url: "https://agriculture.ec.europa.eu/document/download/beb64ad4-c447-4fe3-92b8-7c0be682065b_en?filename=market-situation-olive-oil-table-olives_en.pdf" },
    { name: "Olive Oil Times · IOC estimates, 23 November 2026", url: "https://www.oliveoiltimes.com/production/global-olive-oil-production-set-to-rise-as-stocks-recover/146125" },
    { name: "Certified Origins · Olive Oil Market Report, October 2026", url: "https://certifiedorigins.com/olive-oil-market-report-oct-2026/" },
  ],
  tunisiaSources: [
    { name: "Ecofin Agency · Central Bank of Tunisia, 11 December 2026", url: "https://www.ecofinagency.com/news-agriculture/1112-61748-tunisia-expects-olive-oil-production-to-fall-by-40-to-50-after-a-record-season" },
    { name: "USDA FAS · Tunisia: Oilseeds and Products Annual, 4 March 2026", url: "https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Oilseeds+and+Products+Annual_Tunis_Tunisia_TS2026-0002.pdf" },
  ],
} as const;

// --- EU quota news --------------------------------------------------------------------------------------

const AFP = { name: "Arab News · AFP, 19 December 2026", url: "https://www.arabnews.pk/middle-east/tunisia-to-seek-larger-higher-value-olive-oil-export-quotas-with-eu-3010440" };
const ONLINE_NEWS = { name: "Tunisia Online News, 27 September 2026", url: "https://www.tunisiaonlinenews.com/tunisia-eu-association-agreement-what-tunisia-wants-and-what-blocks-it/" };
/** The news, newest first, in the order of copy.quotaNews.news. Add a new line at the top here and in the 13 texts. */
export const QUOTA_NEWS = [
  { date: "2026-12-18", source: AFP },
  { date: "2026-09-24", source: ONLINE_NEWS },
  { date: "2026-03-23", source: ONLINE_NEWS },
  { date: "2026-01-29", source: ONLINE_NEWS },
  { date: "2026-01-23", source: { name: "European Commission · Import quota 2026 (PDF)", url: "https://agriculture.ec.europa.eu/document/download/7c241567-55fc-42ed-8add-9701b381e602_en?filename=tunisian-olive-oil-import-quota-2026-01-23_en.pdf" } },
] as const;

// --- Shop price -----------------------------------------------------------------------------------------

export type ShopInput = { mode: "shelf" | "cost"; amount: number; trade: number; shop: number; vat: number };
/** From the cost of a bottle to its shelf price, or back. Margins are shares of the selling price, so 100% and more is no answer. */
export function shopPrice({ mode, amount, trade, shop, vat }: ShopInput) {
  if (amount <= 0 || trade >= 100 || shop >= 100) return null;
  const keepTrade = 1 - trade / 100;
  const keepShop = 1 - shop / 100;
  const tax = 1 + vat / 100;
  const cost = mode === "shelf" ? amount : (amount / tax) * keepShop * keepTrade;
  const toShop = cost / keepTrade;
  const net = toShop / keepShop;
  const shelf = net * tax;
  return { cost, toShop, net, shelf, parts: { cost, trade: toShop - cost, shop: net - toShop, vat: shelf - net } };
}
