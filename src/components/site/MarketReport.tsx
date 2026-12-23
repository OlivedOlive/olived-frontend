import { LeadForm } from "@/components/forms/LeadForm";
import { FactPoints, InfoSection, Sources } from "@/components/site/FactBlocks";
import { PriceChart } from "@/components/site/PriceChart";
import { PriceTable } from "@/components/site/PriceTable";
import { Price, PriceUnits, RateNote, UnitSwitch, type Rate } from "@/components/site/PriceUnits";
import { LinkList, NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { CURRENCIES, dinarRate, euroRates, reportMonths, reportPrices, TRADE_SOURCE, type TradeSeries } from "@/lib/market-prices";
import type { PageContext } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

export const REPORT_PATH = "/market-report";
const TRADE = { name: "Eurostat · Comext (CN 1509 20 00)", url: TRADE_SOURCE };
const CHART = ["TN", "ES", "IT", "GR", "PT"];
const SMALL_TONNES = 100;
/** A smaller move than this counts as stable. */
const STABLE = 0.02;

/** "2026-10" moved by some months. */
const shift = (month: string, by: number) => {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + by);
  return d.toISOString().slice(0, 7);
};
export const reportMonthName = (month: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));

/** The report of one month, made from Eurostat's figures: nobody writes it, so it is never late and never disagrees with the source. */
export async function MarketReport({ ctx, month }: { ctx: PageContext; month?: string }) {
  const { t, copy, href, locale } = ctx;
  const c = copy.marketReport;
  const p = copy.marketPrices;
  const news = copy.leads.newsletter;
  const eyebrow = copy.importDuties.eyebrow;
  const [data, months, ecb, dinar] = await Promise.all([reportPrices(), reportMonths(), euroRates(), dinarRate()]);
  const at = month ?? months[0];

  const pointIn = (s: TradeSeries, m: string) => s.points.find((x) => x.week.startsWith(m));
  const move = (s: TradeSeries, by: number) => {
    const [now, then] = at ? [pointIn(s, at), pointIn(s, shift(at, by))] : [];
    return now && then ? now.price / then.price - 1 : null;
  };
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
  const show = (v: number | null) => (v === null ? "–" : percent.format(v));
  const number = new Intl.NumberFormat(locale);
  const name = at ? reportMonthName(at, locale) : "";
  const tunisia = data?.origins[0];
  const own = tunisia && at ? pointIn(tunisia, at) : undefined;

  if (!data || !tunisia || !own || !at) {
    return (
      <ToolPage ctx={ctx} path={REPORT_PATH} block={{ eyebrow, title: copy.routes.marketReport.name, lead: copy.routes.marketReport.description }} anchor={{ href: "#report", label: c.shortTitle }}>
        <InfoSection id="report" n={1} eyebrow={eyebrow} title={c.shortTitle}>
          <p className="tool-warn">{p.error}</p>
          <div className="fact-sources"><Sources items={[TRADE]} /></div>
        </InfoSection>
        <NextPages ctx={ctx} n={2} pages={["/market-prices", "/harvest-watch"]} />
      </ToolPage>
    );
  }

  const listed = data.origins.filter((s) => pointIn(s, at));
  const from = shift(at, -12);
  const inYear = (s: TradeSeries) => s.points.filter((x) => x.week.slice(0, 7) >= from && x.week.slice(0, 7) <= at);
  const names = Object.fromEntries(listed.map((s) => [s.code, countryName(s.code, locale)]));
  const monthMove = move(tunisia, -1);
  const trend = c.trends[monthMove === null || Math.abs(monthMove) < STABLE ? "flat" : monthMove > 0 ? "up" : "down"];
  const rivals = ["ES", "IT"].flatMap((code) => {
    const other = listed.find((s) => s.code === code);
    return other ? [{ code, gap: own.price / pointIn(other, at)!.price - 1 }] : [];
  });
  const rates: Rate[] = [{ currency: "EUR", value: 1 }, ...CURRENCIES.flatMap((currency) => {
    const source = currency === "TND" ? dinar : ecb;
    const value = source?.values[currency];
    if (!source || !value) return [];
    const rate = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(value);
    const day = new Date(source.day);
    return [{ currency, value, note: currency === "TND" ? fill(p.dinar, { month: reportMonthName(source.day.slice(0, 7), locale), rate }) : fill(p.rate, { date: new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(day), rate }) }];
  })];
  const title = fill(c.title, { month: name });
  const lead = fill(c.lead, { month: name });
  const others = months.filter((m) => m !== at);
  let n = 0;

  return (
    <ToolPage
      ctx={ctx}
      path={REPORT_PATH}
      address={at === months[0] ? REPORT_PATH : `${REPORT_PATH}/${at}`}
      block={{ eyebrow, title, lead }}
      anchor={{ href: "#report", label: c.shortTitle }}
      structuredData={[{ "@type": "Dataset", name: title, description: lead, inLanguage: locale, temporalCoverage: at, isBasedOn: TRADE_SOURCE, creator: { "@type": "Organization", name: "Eurostat" } }]}
    >
      <PriceUnits locale={locale} units={p.units} rates={rates}>
        <InfoSection id="report" n={++n} eyebrow={eyebrow} title={c.shortTitle} lead={trend.text}>
          <div className="report-short">
          <p className="tool-headline">{trend.title}</p>
          <ul className="price-figures">
            <li>
              <span>{names.TN}</span>
              <p><Price value={own.price} /></p>
              <em>{c.monthAgo}: <span dir="ltr">{show(monthMove)}</span></em>
              <em>{p.columns.yearAgo}: <span dir="ltr">{show(move(tunisia, -12))}</span></em>
            </li>
            {rivals.map((r) => (
              <li key={r.code}>
                <span>{fill(p.gap, { a: names.TN!, b: names[r.code]! })}</span>
                <p><b dir="ltr">{show(r.gap)}</b></p>
                <em>{name}</em>
              </li>
            ))}
            <li>
              <span>{names.TN}: {p.columns.tonnes}</span>
              <p><b dir="ltr">{number.format(own.tonnes)}</b></p>
              <em>{name}</em>
            </li>
          </ul>
          <div className="price-bar">
            <UnitSwitch label={p.unitLabel} locale={locale} />
            <p className="price-live"><RateNote /></p>
          </div>
          </div>
        </InfoSection>

        <InfoSection id="prices" n={++n} eyebrow={eyebrow} title={p.originsTitle} lead={p.originsText} tinted>
          <PriceTable
            rows={listed.map((s) => {
              const now = pointIn(s, at)!;
              return { code: s.code, name: names[s.code]!, when: name, price: now.price, cells: [show(move(s, -1)), show(move(s, -12)), number.format(now.tonnes)], trend: inYear(s).map((x) => x.price), small: now.tonnes < SMALL_TONNES };
            })}
            columns={[c.monthAgo, p.columns.yearAgo, p.columns.tonnes]}
            labels={{ country: p.columns.country, trend: p.columns.trend, small: p.small, download: p.download }}
            file={`olive-oil-market-report-${at}`}
          />
          <div className="fact-sources"><Sources items={[TRADE]} /></div>
        </InfoSection>

        <InfoSection id="chart" n={++n} eyebrow={eyebrow} title={p.chartTitle} lead={p.chartText}>
          <PriceChart series={CHART.flatMap((code) => listed.find((s) => s.code === code) ?? []).map((s) => ({ code: s.code, points: inYear(s) }))} names={names} locale={locale} label={p.chartTitle} monthly />
        </InfoSection>
      </PriceUnits>

      <InfoSection id="method" n={++n} eyebrow={eyebrow} title={c.methodTitle} tinted>
        <FactPoints items={c.method} />
      </InfoSection>

      {others.length > 0 && (
        <InfoSection id="reports" n={++n} eyebrow={eyebrow} title={c.older}>
          <LinkList items={others.map((m) => ({
            title: reportMonthName(m, locale),
            text: m === months[0] ? c.newest : fill(c.title, { month: reportMonthName(m, locale) }),
            href: href(m === months[0] ? REPORT_PATH : `${REPORT_PATH}/${m}`),
          }))} />
        </InfoSection>
      )}

      <InfoSection id="email" n={++n} eyebrow={news.eyebrow} title={p.mailTitle} lead={p.mailText} tinted>
        <LeadForm kind="newsletter" t={t.form} l={copy.leads.form} submit={news.submit} done={news.done} />
      </InfoSection>

      <NextPages ctx={ctx} n={++n} pages={["/harvest-watch", "/market-prices", "/solutions/supply-planner"]} />
    </ToolPage>
  );
}
