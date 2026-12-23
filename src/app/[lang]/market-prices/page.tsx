import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/forms/LeadForm";
import { InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { PriceChart } from "@/components/site/PriceChart";
import { PriceTable, type PriceRow } from "@/components/site/PriceTable";
import { Price, PriceUnits, RateNote, UnitSwitch, type Rate } from "@/components/site/PriceUnits";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { CURRENCIES, dinarRate, DINAR_SOURCE, euroRates, marketPrices, PRICE_SOURCE, RATE_SOURCE, TRADE_SOURCE, tradePrices, type PriceSeries, type TradeSeries } from "@/lib/market-prices";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

const PATH = "/market-prices";
const SOURCE = { name: "European Commission · DG AGRI", url: PRICE_SOURCE };
const TRADE = { name: "Eurostat · Comext (CN 1509 20 00)", url: TRADE_SOURCE };
/** A chart stays readable with five lines at most: the table has every country. */
const CHART = ["TN", "ES", "IT", "GR", "PT"];
const RATE = { name: "European Central Bank", url: RATE_SOURCE };
const DINAR = { name: "European Commission · InforEuro", url: DINAR_SOURCE };
/** Under this quantity one order can move the price: the row says so. */
const SMALL_TONNES = 100;
const WEEK = 7 * 86_400_000;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The change from an earlier week to the last one, as a share; null when that week is missing. */
function change(s: PriceSeries, weeks?: number): number | null {
  const last = s.points.at(-1)!;
  const target = weeks ? Date.parse(last.week) - weeks * WEEK : 0;
  const before = weeks ? s.points.findLast((p) => Date.parse(p.week) <= target) : s.points[0];
  return before && before !== last ? last.price / before.price - 1 : null;
}

/** The month twelve months before the newest one of the list: where the charts begin. */
const yearStart = (list: TradeSeries[]) => {
  const newest = list.map((s) => s.points.at(-1)!.week).sort().at(-1)!;
  return `${Number(newest.slice(0, 4)) - 1}${newest.slice(4)}`;
};

/** How far a country's last price is from the price of `base` in the same month, as a share. */
function gap(s: TradeSeries, base: TradeSeries): number | null {
  const last = s.points.at(-1)!;
  const other = base.points.find((p) => p.week === last.week);
  return other && s !== base ? last.price / other.price - 1 : null;
}

/** The change from the same month a year before, as a share; null when that month is missing. */
function yearChange(s: TradeSeries): number | null {
  const last = s.points.at(-1)!;
  const month = `${Number(last.week.slice(0, 4)) - 1}${last.week.slice(4)}`;
  const before = s.points.find((p) => p.week === month);
  return before ? last.price / before.price - 1 : null;
}

/** Extra virgin prices by country: monthly from Eurostat's customs figures, Tunisia first, and weekly for the EU from the Commission. Never an OLIVED price. */
export default async function MarketPricesPage() {
  const ctx = await getPageContext();
  const { t, copy, locale } = ctx;
  const c = copy.marketPrices;
  const news = copy.leads.newsletter;
  const eyebrow = copy.importDuties.eyebrow;
  const [series, trade, ecb, dinar] = await Promise.all([marketPrices(), tradePrices(), euroRates(), dinarRate()]);
  const names = Object.fromEntries([...(series ?? []), ...(trade?.origins ?? [])].map((s) => [s.code, countryName(s.code, locale)]));
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const show = (v: number | null) => (v === null ? "–" : percent.format(v));
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const number = new Intl.NumberFormat(locale);
  const inMonth = (iso: string) => month.format(new Date(iso));
  const inDays = (iso: string) => date.format(new Date(iso));
  // A currency without a rate today is left out.
  const rates: Rate[] = [{ currency: "EUR", value: 1 }, ...CURRENCIES.flatMap((currency) => {
    const from = currency === "TND" ? dinar : ecb;
    const value = from?.values[currency];
    if (!from || !value) return [];
    const rate = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
    return [{ currency, value, note: currency === "TND" ? fill(c.dinar, { month: inMonth(from.day), rate }) : fill(c.rate, { date: inDays(from.day), rate }) }];
  })];
  const tunisia = trade?.origins.find((s) => s.code === "TN");
  const from = trade ? yearStart(trade.origins) : "";
  const row = (s: TradeSeries, cells: string[]): PriceRow => {
    const last = s.points.at(-1)!;
    return { code: s.code, name: countryName(s.code, locale), when: inMonth(last.week), price: last.price, cells, trend: s.points.filter((p) => p.week >= from).map((p) => p.price), small: last.tonnes < SMALL_TONNES };
  };
  const tonnes = (s: TradeSeries) => number.format(s.points.at(-1)!.tonnes);
  const labels = { country: c.columns.country, trend: c.columns.trend, small: c.small, download: c.download };
  // Tunisia's own price against two producers, always in the same month.
  const rivals = tunisia ? ["ES", "IT"].flatMap((code) => {
    const other = trade!.origins.find((s) => s.code === code);
    const week = other?.points.at(-1)!.week;
    const own = tunisia.points.find((p) => p.week === week);
    return other && own ? [{ code, week: own.week, gap: own.price / other.points.at(-1)!.price - 1 }] : [];
  }) : [];
  const inChart = (codes: string[], list: PriceSeries[]) => codes.flatMap((code) => list.find((s) => s.code === code) ?? []);
  const monthly = trade ? inChart(CHART, trade.origins).map((s) => ({ code: s.code, points: s.points.filter((p) => p.week >= from) })) : [];
  let n = 0;

  return (
    <ToolPage
      ctx={ctx}
      path={PATH}
      block={{ ...c, eyebrow }}
      anchor={{ href: "#prices", label: c.tableTitle }}
      structuredData={series || trade ? [{ "@type": "Dataset", name: c.title, description: c.lead, inLanguage: locale, isBasedOn: [TRADE_SOURCE, PRICE_SOURCE], creator: [{ "@type": "Organization", name: "Eurostat" }, { "@type": "Organization", name: "European Commission" }] }] : []}
    >
      <PriceUnits locale={locale} units={c.units} rates={rates}>
      <div className="price-top">
        {tunisia && (
          <ul className="price-figures">
            <li>
              <span>{names.TN}, {inMonth(tunisia.points.at(-1)!.week)}</span>
              <p><Price value={tunisia.points.at(-1)!.price} /></p>
              <em>{c.columns.yearAgo}: <span dir="ltr">{show(yearChange(tunisia))}</span></em>
            </li>
            {rivals.map((r) => (
              <li key={r.code}>
                <span>{fill(c.gap, { a: names.TN!, b: names[r.code]! })}</span>
                <p><b dir="ltr">{show(r.gap)}</b></p>
                <em>{inMonth(r.week)}</em>
              </li>
            ))}
            <li>
              <span>{fill(c.sold, { country: names.TN! })}</span>
              <p><b dir="ltr">{number.format(tunisia.points.slice(-12).reduce((sum, p) => sum + p.tonnes, 0))}</b></p>
              <em>{inMonth(tunisia.points.slice(-12)[0]!.week)} – {inMonth(tunisia.points.at(-1)!.week)}</em>
            </li>
          </ul>
        )}
        <div className="price-bar">
          <UnitSwitch label={c.unitLabel} locale={locale} />
          <p className="price-live">
            <b>{c.updated}</b>
            {trade && tunisia && <span>{fill(c.fromEurostat, { month: inMonth(tunisia.points.at(-1)!.week), date: inDays(trade.published) })}</span>}
            {series && <span>{fill(c.fromCommission, { date: inDays(series[0]!.points.at(-1)!.week) })}</span>}
            <RateNote />
          </p>
          <Link className="ux-button ux-button-ghost" href={ctx.href("/price-alert")}><span>{copy.routes.priceAlert.name}</span> <i aria-hidden="true">→</i></Link>
        </div>
      </div>

      <InfoSection id="prices" n={++n} eyebrow={eyebrow} title={c.originsTitle} lead={c.originsText}>
        {trade ? <PriceTable rows={trade.origins.map((s) => row(s, [show(yearChange(s)), show(tunisia ? gap(s, tunisia) : null), tonnes(s)]))} columns={[c.columns.yearAgo, c.columns.versus, c.columns.tonnes]} labels={labels} file="olive-oil-prices-producers" /> : <p className="tool-warn">{c.error}</p>}
        <div className="fact-sources"><Sources items={[TRADE]} /></div>
      </InfoSection>

      {trade && (
        <InfoSection id="chart" n={++n} eyebrow={eyebrow} title={c.chartTitle} lead={c.chartText} tinted>
          <PriceChart series={monthly} names={names} locale={locale} label={c.chartTitle} monthly />
        </InfoSection>
      )}

      {trade && (
        <InfoSection id="buyers" n={++n} eyebrow={eyebrow} title={c.buyersTitle} lead={c.buyersText}>
          <PriceTable rows={trade.buyers.map((s) => row(s, [show(yearChange(s)), tonnes(s)]))} columns={[c.columns.yearAgo, c.columns.tonnes]} labels={labels} file="olive-oil-prices-buyers" find={{ label: c.find, all: c.all, none: c.none, first: 12 }} />
          <div className="fact-sources"><Sources items={[TRADE]} /></div>
        </InfoSection>
      )}

      <InfoSection id="weekly" n={++n} eyebrow={eyebrow} title={c.weeklyTitle} lead={c.unit} tinted>
        {series ? (
          <PriceTable
            rows={series.map((s) => ({
              code: s.code,
              name: names[s.code]!,
              when: fill(c.latest, { date: inDays(s.points.at(-1)!.week) }),
              price: s.points.at(-1)!.price,
              cells: [show(change(s, 4)), show(change(s))],
              trend: s.points.map((p) => p.price),
            }))}
            columns={[c.columns.month, c.columns.year]}
            labels={labels}
            file="olive-oil-prices-eu-weekly"
          />
        ) : (
          <p className="tool-warn">{c.error}</p>
        )}
        {series && <div className="price-weekly"><PriceChart series={inChart(CHART, series)} names={names} locale={locale} label={c.weeklyTitle} /></div>}
        <div className="fact-sources"><Sources items={[SOURCE, ...(ecb ? [RATE] : []), ...(dinar ? [DINAR] : [])]} /></div>
      </InfoSection>

      </PriceUnits>

      <InfoSection id="read" n={++n} eyebrow={eyebrow} title={c.readTitle}>
        <Tips items={c.read} />
      </InfoSection>

      <InfoSection id="email" n={++n} eyebrow={news.eyebrow} title={c.mailTitle} lead={c.mailText} tinted>
        <LeadForm kind="newsletter" t={t.form} l={copy.leads.form} submit={news.submit} done={news.done} />
      </InfoSection>

      <NextPages ctx={ctx} n={++n} pages={["/price-alert", "/solutions/compare-offers", "/price-box", "/harvest-report"]} />
    </ToolPage>
  );
}
