import type { Metadata } from "next";
import { InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { HARVEST, NEWS_CHECKED_ON } from "@/content/market-news";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

const PATH = "/harvest-watch";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The forecasts of the running harvest, country by country, next to the season before. */
export default async function HarvestWatchPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.harvestWatch;
  const { season, lastSeason, countries } = HARVEST;
  const block = { eyebrow: copy.importDuties.eyebrow, title: fill(c.title, { season }), lead: c.lead };
  const eyebrow = block.eyebrow;
  const number = new Intl.NumberFormat(locale);
  const tonnes = (thousand: number) => number.format(thousand * 1000);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" });
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(NEWS_CHECKED_ON));
  const top = Math.max(...countries.flatMap((x) => [x.before, x.now]));
  const most = Math.max(...HARVEST.tunisia.map((x) => x.tonnes));
  return (
    <ToolPage
      ctx={ctx}
      path={PATH}
      block={block}
      anchor={{ href: "#countries", label: c.tableTitle }}
      structuredData={[{ "@type": "Dataset", name: block.title, description: c.lead, inLanguage: locale, dateModified: NEWS_CHECKED_ON, isBasedOn: HARVEST.sources.map((s) => s.url), creator: { "@type": "Organization", name: "International Olive Council" } }]}
    >
      <InfoSection id="countries" n={1} eyebrow={eyebrow} title={c.tableTitle} lead={c.tableText}>
        <ul className="harvest-key" aria-hidden="true"><li data-season="before">{lastSeason}</li><li data-season="now">{season}</li></ul>
        <div className="cmp-scroll">
          <table className="price-table price-table-world harvest-table">
            <thead><tr><th scope="col">{copy.marketPrices.columns.country}</th><th scope="col" className="price-wide" aria-hidden="true" /><th scope="col">{lastSeason} (t)</th><th scope="col">{season} (t)</th><th scope="col">{c.change}</th></tr></thead>
            <tbody>
              {countries.map((x) => (
                <tr key={x.code} data-code={x.code}>
                  <th scope="row">{countryName(x.code, locale)}</th>
                  <td className="price-wide" aria-hidden="true">
                    <i data-season="before" style={{ width: `${(x.before / top) * 100}%` }} />
                    <i data-season="now" style={{ width: `${(x.now / top) * 100}%` }} />
                  </td>
                  <td><span dir="ltr">{tonnes(x.before)}</span></td>
                  <td><b dir="ltr">{tonnes(x.now)}</b></td>
                  <td><span dir="ltr">{percent.format(x.now / x.before - 1)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fact-sources"><Sources items={HARVEST.sources} /></div>
      </InfoSection>

      <InfoSection id="tunisia" n={2} eyebrow={eyebrow} title={c.tunisiaTitle} lead={c.tunisiaText} tinted>
        <ul className="fact-bars">
          {HARVEST.tunisia.map((x) => (
            <li key={x.name}>
              <span>{x.name}, {month.format(new Date(`${x.when}-01T00:00:00Z`))}</span>
              <strong dir="ltr">{tonnes(x.tonnes)} t</strong>
              <i aria-hidden="true"><em style={{ width: `${(x.tonnes / most) * 100}%` }} /></i>
            </li>
          ))}
        </ul>
        <div className="fact-sources"><Sources items={HARVEST.tunisiaSources} /></div>
      </InfoSection>

      <InfoSection id="world" n={3} eyebrow={eyebrow} title={c.worldTitle}>
        <p className="co-text">{c.worldText}</p>
      </InfoSection>

      <InfoSection id="buyers" n={4} eyebrow={eyebrow} title={c.adviceTitle} lead={fill(c.updated, { date })} tinted>
        <Tips items={c.advice} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/market-report", "/solutions/supply-planner", "/tunisian-olive-oil"]} />
    </ToolPage>
  );
}
