import type { Metadata } from "next";
import { InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { EU_QUOTA, UK_QUOTA } from "@/content/trade-facts";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

const PATH = "/global-export/duty-free-quotas";
const ROWS = ["volume", "apply", "who", "security", "proof"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The EU and UK duty-free quotas for Tunisian olive oil: rules, demand and what is left. */
export default async function DutyFreeQuotasPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.quotas;
  const eyebrow = copy.importDuties.eyebrow;
  const n = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const tonnes = (v: number) => `${n.format(v)} t`;
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const top = Math.max(...UK_QUOTA.left.map((x) => x.kg));
  const demand = [
    { key: "asked", label: c.asked, value: EU_QUOTA.asked },
    { key: "available", label: c.available, value: EU_QUOTA.tonnes },
  ];
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#rules", label: c.rulesTitle }}>
      <InfoSection id="rules" n={1} eyebrow={eyebrow} title={c.rulesTitle} lead={c.note}>
        <div className="cmp-scroll">
          <table className="price-table fact-table">
            <thead>
              <tr>
                <td />
                <th scope="col">{countryName("EU", locale)} <small dir="ltr">09.4032</small></th>
                <th scope="col">{countryName("GB", locale)} <small dir="ltr">05.4032</small></th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((k) => (
                <tr key={k}>
                  <th scope="row">{c.labels[k]}</th>
                  <td data-label={countryName("EU", locale)}>{c.eu[k]}</td>
                  <td data-label={countryName("GB", locale)}>{c.uk[k]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fact-sources"><Sources items={[...EU_QUOTA.sources, ...UK_QUOTA.sources]} /></div>
      </InfoSection>

      <InfoSection id="eu" n={2} eyebrow={eyebrow} title={c.euTitle} lead={c.euText} tinted>
        <ul className="fact-bars">
          {demand.map((x) => (
            <li key={x.key} data-key={x.key}>
              <span>{x.label}</span>
              <strong dir="ltr">{tonnes(x.value)}</strong>
              <i aria-hidden="true"><em style={{ width: `${(x.value / EU_QUOTA.asked) * 100}%` }} /></i>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection id="uk" n={3} eyebrow={eyebrow} title={c.ukTitle} lead={c.ukText}>
        <ul className="fact-bars fact-bars-short">
          {UK_QUOTA.left.map((x) => (
            <li key={x.month}>
              <span>{month.format(new Date(Date.UTC(2026, x.month - 1, 1)))}</span>
              <strong dir="ltr">{tonnes(x.kg / 1000)}</strong>
              <i aria-hidden="true"><em style={{ width: `${(x.kg / top) * 100}%` }} /></i>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection id="tips" n={4} eyebrow={eyebrow} title={copy.guides.tipsTitle} tinted>
        <Tips items={c.tips} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/solutions/landed-cost", "/global-export/import-duties", "/guides/import-documents"]} />
    </ToolPage>
  );
}
