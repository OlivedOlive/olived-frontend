import type { Metadata } from "next";
import { InfoSection, Sources } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { CopyText } from "@/components/site/TopicTools";
import { Button } from "@/components/site/ui";
import { TUNISIA } from "@/content/buyer-tools";
import { fill } from "@/content/copy";
import { HARVEST } from "@/content/market-news";
import { localizeHref } from "@/i18n/config";
import { countryName } from "@/lib/route-names";
import { site } from "@/lib/site";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/tunisian-olive-oil/data";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The main olive oil figures as tables and CSV files, free to quote with a link. */
export default async function OliveOilDataPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.topics.data;
  const n = new Intl.NumberFormat(locale);
  const pct = new Intl.NumberFormat(locale, { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 0 });
  const url = `${site.url}${localizeHref(locale, PATH)}`;
  const file = (name: string) => `/open-data/${name}.csv`;
  const dataset = {
    "@type": "Dataset",
    name: c.title,
    description: c.description,
    url,
    inLanguage: locale,
    isAccessibleForFree: true,
    creator: { "@id": `${site.url}/#organization` },
    isBasedOn: [TUNISIA.source.url, HARVEST.sources[0].url],
    distribution: ["tunisia-olive-oil-seasons", "olive-oil-harvest-by-country"].map((f) => ({ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${site.url}${file(f)}` })),
  };
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#seasons", label: c.seasonsTitle }} structuredData={[dataset]}>
      <InfoSection id="seasons" n={1} eyebrow={c.eyebrow} title={c.seasonsTitle}>
        <div className="cmp-scroll">
          <table className="price-table price-table-world">
            <thead><tr><th scope="col">{c.season}</th><th scope="col">{c.production}</th><th scope="col">{c.exports}</th></tr></thead>
            <tbody>
              {TUNISIA.years.map((y) => (
                <tr key={y.season}>
                  <th scope="row"><bdi dir="ltr">{y.season}</bdi> {y.forecast && <em>{c.forecast}</em>}</th>
                  <td>{n.format(y.production)}</td>
                  <td>{n.format(y.exports)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ux-actions"><a className="ux-button ux-button-secondary" href={file("tunisia-olive-oil-seasons")} download><span>{c.csv}</span></a></div>
        <div className="fact-sources"><Sources items={[TUNISIA.source]} /></div>
      </InfoSection>
      <InfoSection id="world" n={2} eyebrow={c.eyebrow} title={c.worldTitle} tinted>
        <div className="cmp-scroll">
          <table className="price-table price-table-world">
            <thead>
              <tr>
                <th scope="col">{c.country}</th>
                <th scope="col">{fill(c.thousand, { season: HARVEST.lastSeason })}</th>
                <th scope="col">{fill(c.thousand, { season: HARVEST.season })}</th>
                <th scope="col">{c.change}</th>
              </tr>
            </thead>
            <tbody>
              {HARVEST.countries.map((x) => (
                <tr key={x.code} data-code={x.code}>
                  <th scope="row">{countryName(x.code, locale)}</th>
                  <td>{n.format(x.before)}</td>
                  <td>{n.format(x.now)}</td>
                  <td><bdi dir="ltr">{pct.format(x.now / x.before - 1)}</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ux-actions"><a className="ux-button ux-button-secondary" href={file("olive-oil-harvest-by-country")} download><span>{c.csv}</span></a></div>
        <div className="fact-sources"><Sources items={[HARVEST.sources[0]]} /></div>
      </InfoSection>
      <InfoSection id="sources" n={3} eyebrow={c.eyebrow} title={c.whyTitle}>
        <p className="co-text">{c.why}</p>
      </InfoSection>
      <InfoSection id="quote" n={4} eyebrow={c.eyebrow} title={c.citeTitle} lead={c.press}>
        <CopyText text={fill(c.cite, { url })} label={c.copy} done={c.copied} />
        <div className="ux-actions"><Button href={contactHref(href, { interest: "general", topic: c.name })} label={c.contact} variant="ghost" /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/tunisian-olive-oil", "/harvest-watch", "/market-prices"]} />
    </ToolPage>
  );
}
