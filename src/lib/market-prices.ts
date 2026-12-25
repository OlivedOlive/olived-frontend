import { cacheLife } from "next/cache";

/** The countries of the weekly EU table, by their code in the Commission's data: the ones with a national price of extra virgin oil. */
export const PRICE_COUNTRIES = [
  { api: "ES", code: "ES" },
  { api: "IT", code: "IT" },
  { api: "EL", code: "GR" },
  { api: "PT", code: "PT" },
  { api: "HR", code: "HR" },
] as const;
export const PRICE_SOURCE = "https://agriculture.ec.europa.eu/data-and-analysis/markets/price-data/price-monitoring-sector/olive-oil_en";
const API = "https://ec.europa.eu/agrifood/api/oliveOil/prices";
const PRODUCT = "Extra virgin olive oil (up to 0.8%)";
const MARKET = "Average national price";

export type PricePoint = { week: string; price: number };
export type PriceSeries = { code: string; points: PricePoint[] };

/** "13/12/2026" → "2026-12-13", so weeks sort as text. */
const isoDay = (d: string) => d.split("/").reverse().join("-");
const apiDay = (d: Date) => d.toISOString().slice(0, 10).split("-").reverse().join("/");

/** The last prices this server received: shown, with their own dates, while the service is down. */
let lastGood: PriceSeries[] | null = null;

/** The Commission's service often answers with a passing error (500), and with 429 after about 20 requests in a short time, so a failed request is tried again up to five times, a little later each time.
 * It gives up after 25 seconds in all: Next.js stops the whole build when a page needs more than 60. */
const PATIENCE = 25_000;
/** Services that just failed, by address, and until when they are left alone: a build asks for the same page several times, and must not wait each time. */
const resting = new Map<string, number>();

function ask(url: string): Promise<string> {
  const service = url.split("?")[0]!;
  if ((resting.get(service) ?? 0) > Date.now()) return Promise.reject(new Error("no answer a moment ago"));
  // The hard stop: whatever a request is doing, the page goes on without it.
  return new Promise((resolve, reject) => {
    const stop = setTimeout(() => reject(new Error("no answer in time")), PATIENCE);
    tries(url).then(resolve, reject).finally(() => clearTimeout(stop));
  }).catch((error) => {
    resting.set(service, Date.now() + 240_000);
    throw error;
  }) as Promise<string>;
}

async function tries(url: string): Promise<string> {
  const end = Date.now() + PATIENCE;
  for (let attempt = 1; ; attempt++) {
    try {
      // no-store: "use cache" below already keeps the prices, and the second cache of fetch would drop the time limit.
      const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(Math.min(12_000, end - Date.now())) });
      // The text is read here, so an answer that stops halfway is tried again too.
      if (response.ok) return await response.text();
      throw new Error(`status ${response.status}`);
    } catch (error) {
      // Another try needs a second of its own after the wait.
      if (attempt === 6 || Date.now() + attempt * 1000 + 1000 > end) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}

/**
 * Weekly average national prices of extra virgin olive oil, in euros per kg, for the last 12 months.
 * The data is free to reuse with its source. Read twice a day at most. When the service does
 * not answer: the last prices received, or null without any, and it is asked again after a few minutes.
 */
export async function marketPrices(): Promise<PriceSeries[] | null> {
  "use cache";
  try {
    const end = new Date();
    const begin = new Date(end);
    begin.setUTCFullYear(begin.getUTCFullYear() - 1);
    const query = new URLSearchParams({ memberStateCodes: PRICE_COUNTRIES.map((c) => c.api).join(","), markets: MARKET, beginDate: apiDay(begin), endDate: apiDay(end) });
    const rows = JSON.parse(await ask(`${API}?${query}`)) as { memberStateCode: string; endDate: string; price: string; unit: string; product: string; market: string }[];
    const series = PRICE_COUNTRIES.map(({ api, code }) => ({
      code,
      points: rows
        .filter((r) => r.memberStateCode === api && r.product === PRODUCT && r.market === MARKET && r.unit === "€/100kg")
        .map((r) => ({ week: isoDay(r.endDate), price: Number(r.price.replace(/[^\d.]/g, "")) / 100 }))
        .filter((p) => p.price > 0)
        .sort((a, b) => a.week.localeCompare(b.week)),
    })).filter((s) => s.points.length > 1);
    if (series.length === 0) throw new Error("no prices");
    cacheLife({ stale: 3600, revalidate: 43_200, expire: 604_800 });
    lastGood = series;
    return series;
  } catch (error) {
    console.warn("Olive oil prices:", error instanceof Error ? error.message : error);
    cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
    return lastGood;
  }
}

/** Eurostat's trade figures by month (Comext), product 1509 20 00: extra virgin olive oil. */
export const TRADE_SOURCE = "https://ec.europa.eu/eurostat/databrowser/view/ds-045409/default/table?lang=en";
const TRADE_API = "https://ec.europa.eu/eurostat/api/comext/dissemination/statistics/1.0/data/DS-045409";
/** Countries that grow olives: the others in the figures only sell the oil on. Tunisia comes first on the page. */
const PRODUCERS = new Set(["TN", "ES", "IT", "GR", "PT", "MA", "EG", "AR", "CL", "TR", "FR", "DZ", "PE", "HR", "SI", "CY", "LB", "SY", "JO", "AL", "AU", "ZA", "US", "BR", "UY", "PS"]);
/** Codes of groups and special territories, which are not countries. */
const NOT_A_COUNTRY = /^(EU|EA|ZZ|Q[M-Z]|X[A-JL-Z])$/;
/** A month with fewer tonnes gives a price by chance, so it is left out. */
const MIN_TONNES = 20;
/** Producers shown from a smaller quantity on, always with the "small quantity" mark: Palestine sells the EU a few tonnes of bottled oil a month. */
const MIN_TONNES_OF: Record<string, number> = { PS: 1 };
/** Countries OLIVED leaves out of its lists. */
const LEFT_OUT = new Set(["IL"]);
const MIN_MONTHS = 6;

/** A month ("2026-10-01"): the average price in euros per kg, and the tonnes it comes from. */
export type TradePoint = PricePoint & { tonnes: number };
export type TradeSeries = { code: string; points: TradePoint[] };
/** `origins`: what the EU pays for the oil of each producer. `buyers`: what each country pays for oil from the EU. */
export type TradePrices = { origins: TradeSeries[]; buyers: TradeSeries[]; published: string };
type Comext = { updated: string; id: string[]; size: number[]; value: Record<string, number>; dimension: Record<string, { category: { index: Record<string, number> } }> };

let lastTrade: TradePrices | null = null;

/** The months of every partner country with enough oil, the largest partner first. Flow 1 is what comes in, 2 what goes out. */
async function tradeFlow(flow: 1 | 2, from?: string): Promise<{ series: TradeSeries[]; published: string }> {
  const since = new Date();
  since.setUTCMonth(since.getUTCMonth() - 16, 1);
  const query = new URLSearchParams({ format: "JSON", lang: "en", freq: "M", reporter: "EU27_2020", product: "15092000", flow: String(flow), sinceTimePeriod: from ?? since.toISOString().slice(0, 7) });
  const data = JSON.parse(await ask(`${TRADE_API}?${query}&indicators=VALUE_IN_EUROS&indicators=QUANTITY_IN_100KG`)) as Comext;
  const index = (name: string) => data.dimension[name]!.category.index;
  /** The value at one partner, indicator and month: the figures come as one flat list. */
  const read = (at: Record<string, number>) => data.value[data.id.reduce((sum, name, i) => sum * data.size[i]! + (at[name] ?? 0), 0)] ?? 0;
  const { VALUE_IN_EUROS: value, QUANTITY_IN_100KG: quantity } = index("indicators") as { VALUE_IN_EUROS: number; QUANTITY_IN_100KG: number };
  const months = Object.entries(index("time")).sort(([a], [b]) => a.localeCompare(b));
  const series = Object.entries(index("partner")).map(([partner, p]) => ({
    code: partner === "XS" ? "RS" : partner,
    points: months.flatMap(([month, time]) => {
      const tonnes = read({ partner: p, indicators: quantity, time }) / 10;
      const euros = read({ partner: p, indicators: value, time });
      return tonnes >= (MIN_TONNES_OF[partner] ?? MIN_TONNES) && euros > 0 ? [{ week: `${month}-01`, price: euros / tonnes / 1000, tonnes: Math.round(tonnes) }] : [];
    }),
  })).filter((s) => /^[A-Z]{2}$/.test(s.code) && !NOT_A_COUNTRY.test(s.code) && !LEFT_OUT.has(s.code) && s.points.length >= MIN_MONTHS);
  // A country whose last month is old would look like a price of today.
  const newest = Math.max(...series.map((s) => Date.parse(s.points.at(-1)!.week)));
  const sum = (s: TradeSeries) => s.points.reduce((n, p) => n + p.tonnes, 0);
  return {
    series: series.filter((s) => newest - Date.parse(s.points.at(-1)!.week) < 125 * 86_400_000).sort((a, b) => sum(b) - sum(a)),
    published: data.updated.slice(0, 10),
  };
}

/** Monthly prices of extra virgin olive oil from the EU's customs figures, by producing and by buying country. Tunisia is the first producer. Fails like `marketPrices`. */
export async function tradePrices(): Promise<TradePrices | null> {
  "use cache";
  try {
    const [into, out] = await Promise.all([tradeFlow(1), tradeFlow(2)]);
    const origins = into.series.filter((s) => PRODUCERS.has(s.code)).sort((a, b) => Number(b.code === "TN") - Number(a.code === "TN"));
    if (origins.length === 0 || out.series.length === 0) throw new Error("no prices");
    cacheLife({ stale: 3600, revalidate: 43_200, expire: 604_800 });
    lastTrade = { origins, buyers: out.series, published: into.published };
    return lastTrade;
  } catch (error) {
    console.warn("Olive oil trade prices:", error instanceof Error ? error.message : error);
    cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
    return lastTrade;
  }
}

/** The first month with a market report, and the month its figures begin: every report looks back one year. */
export const FIRST_REPORT = "2026-01";
const REPORT_DATA_FROM = "2024-12";
let lastReport: { origins: TradeSeries[]; published: string } | null = null;

/** The figures behind the monthly market reports: like `tradePrices`, by producing country only, over a longer time. */
export async function reportPrices(): Promise<{ origins: TradeSeries[]; published: string } | null> {
  "use cache";
  try {
    const { series, published } = await tradeFlow(1, REPORT_DATA_FROM);
    const origins = series.filter((s) => PRODUCERS.has(s.code)).sort((a, b) => Number(b.code === "TN") - Number(a.code === "TN"));
    if (origins[0]?.code !== "TN") throw new Error("no figures for Tunisia");
    cacheLife({ stale: 3600, revalidate: 43_200, expire: 604_800 });
    lastReport = { origins, published };
    return lastReport;
  } catch (error) {
    console.warn("Market report:", error instanceof Error ? error.message : error);
    cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
    return lastReport;
  }
}

/** A report compares these: EU countries send Eurostat their figures some weeks after Tunisia's are there. */
const REPORT_NEEDS = ["TN", "ES", "IT"];

/** The months with a report ("2026-09"), newest first: a new one appears as soon as Eurostat has the figures it compares. */
export async function reportMonths(): Promise<string[]> {
  const data = await reportPrices();
  const has = (code: string, month: string) => data?.origins.some((s) => s.code === code && s.points.some((p) => p.week.startsWith(month)));
  return (data?.origins[0]!.points ?? []).map((p) => p.week.slice(0, 7)).filter((m) => m >= FIRST_REPORT && REPORT_NEEDS.every((code) => has(code, m))).reverse();
}

/** The currencies a price can be shown in, after the euro: Tunisia's own, then those of large buying countries. */
export const CURRENCIES = ["USD", "TND", "GBP", "CAD", "JPY", "CNY"] as const;
/** The European Central Bank's reference rates, published on every working day. */
export const RATE_SOURCE = "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html";
/** The European Commission's own rates, one for each month: the ECB has none for the Tunisian dinar. */
export const DINAR_SOURCE = "https://commission.europa.eu/funding-tenders/procedures-guidelines-tenders/information-contractors-and-beneficiaries/exchange-rate-inforeuro_en";
/** What one euro is worth, by currency, from `day` on. */
export type EuroRates = { day: string; values: Record<string, number> };
let lastRates: EuroRates | null = null;
let lastDinar: EuroRates | null = null;

/** The ECB's rates of the last working day. Fails like `marketPrices`: null without any rate. */
export async function euroRates(): Promise<EuroRates | null> {
  "use cache";
  try {
    const xml = await ask("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml");
    const day = /time=['"](\d{4}-\d\d-\d\d)['"]/.exec(xml)?.[1];
    const values = Object.fromEntries([...xml.matchAll(/currency=['"]([A-Z]{3})['"] rate=['"]([\d.]+)['"]/g)].map((m) => [m[1]!, Number(m[2])]));
    if (!day || !(values.USD! > 0)) throw new Error("no rates");
    cacheLife({ stale: 3600, revalidate: 43_200, expire: 604_800 });
    lastRates = { day, values };
    return lastRates;
  } catch (error) {
    console.warn("Euro exchange rates:", error instanceof Error ? error.message : error);
    cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
    return lastRates;
  }
}

/** The dinar's rate of this month. Fails like `euroRates`. */
export async function dinarRate(): Promise<EuroRates | null> {
  "use cache";
  try {
    const day = `${new Date().toISOString().slice(0, 7)}-01`;
    const query = new URLSearchParams({ lang: "EN", year: day.slice(0, 4), month: String(Number(day.slice(5, 7))) });
    const rows = JSON.parse(await ask(`https://ec.europa.eu/budg/inforeuro/api/public/monthly-rates?${query}`)) as { isoA3Code: string; value: number }[];
    const TND = rows.find((r) => r.isoA3Code === "TND")?.value ?? 0;
    if (!(TND > 0)) throw new Error("no dinar rate");
    cacheLife({ stale: 3600, revalidate: 43_200, expire: 604_800 });
    lastDinar = { day, values: { TND } };
    return lastDinar;
  } catch (error) {
    console.warn("Dinar exchange rate:", error instanceof Error ? error.message : error);
    cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
    return lastDinar;
  }
}
