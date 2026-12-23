import type { Metadata } from "next";
import { InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { UsaCompare } from "@/components/site/UsaCompare";
import { fill } from "@/content/copy";
import { NEWS_CHECKED_ON, US_DUTY_SOURCES, US_ORIGINS } from "@/content/market-news";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

const PATH = "/global-export/tunisia-or-spain-for-usa";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: the same oil trade to the USA from two origins, each with its own duty. */
export default async function UsaComparePage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.usaCompare;
  const eyebrow = copy.importDuties.eyebrow;
  const origins = ["TN", ...US_ORIGINS] as const;
  const names = Object.fromEntries(origins.map((o) => [o, countryName(o, locale)])) as Record<(typeof origins)[number], string>;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(NEWS_CHECKED_ON));
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#calculator", label: copy.landedCost.planTitle }} app>
      <InfoSection id="calculator" n={1} eyebrow={eyebrow} title={copy.routes.usaCompare.name}>
        <UsaCompare l={c} tool={copy.landedCost} names={names} locale={locale} quoteHref={contactHref(href, { interest: "bulk", topic: copy.routes.usaImport.name })} />
      </InfoSection>
      <InfoSection id="duty" n={2} eyebrow={eyebrow} title={c.rulesTitle} lead={fill(c.checked, { date })} tinted>
        <div className="cmp-scroll">
          <table className="price-table price-table-world">
            <thead><tr><th scope="col">{c.columns.origin}</th><th scope="col">{c.columns.normal}</th><th scope="col">{c.columns.extra}</th></tr></thead>
            <tbody>
              {origins.map((o) => (
                <tr key={o} data-code={o}>
                  <th scope="row">{names[o]}</th>
                  <td>{c.normal}</td>
                  <td>{c.extras[o === "TN" ? "none" : o === "TR" ? "added" : "eu"]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fact-sources"><Sources items={US_DUTY_SOURCES} /></div>
      </InfoSection>
      <InfoSection id="tips" n={3} eyebrow={eyebrow} title={copy.guides.tipsTitle}>
        <Tips items={c.tips} />
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/global-export/import-to-usa", "/solutions/landed-cost", "/guides/tunisian-vs-spanish-olive-oil"]} />
    </ToolPage>
  );
}
