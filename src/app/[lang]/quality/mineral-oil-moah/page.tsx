import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { MOAH, TOPICS_CHECKED_ON } from "@/content/topic-facts";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/mineral-oil-moah";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The first EU limit for mineral oil aromatics in olive oil: the levels, their dates and what to ask. */
export default async function MoahPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.topics.moah;
  const date = (day: string) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(day));
  const number = new Intl.NumberFormat(locale, { minimumFractionDigits: 1 });
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#limits", label: c.dataTitle }}>
      <InfoSection id="limits" n={1} eyebrow={c.eyebrow} title={c.dataTitle} lead={fill(copy.topics.checked, { date: date(TOPICS_CHECKED_ON) })}>
        <div className="cmp-scroll">
          <table className="price-table price-table-world">
            <thead><tr><th scope="col">{c.columns.oil}</th><th scope="col">{c.columns.limit}</th><th scope="col">{c.columns.from}</th></tr></thead>
            <tbody>
              {MOAH.limits.map((x) => (
                <tr key={x.oil + x.from}>
                  <th scope="row">{c.oils[x.oil]}</th>
                  <td><b dir="ltr">{number.format(x.mgPerKg)}</b> <span dir="ltr">{MOAH.unit}</span></td>
                  <td>{date(x.from)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="calc-hint">{c.outside}</p>
        <div className="fact-sources"><Sources items={MOAH.sources} /></div>
      </InfoSection>
      <InfoSection id="meaning" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards items={c.points} />
      </InfoSection>
      <InfoSection id="tips" n={3} eyebrow={c.eyebrow} title={copy.guides.tipsTitle}>
        <Tips items={c.tips} />
      </InfoSection>
      <InfoSection id="questions" n={4} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/quality/supplier-file", "/quality/certificate-of-analysis", "/bulk-olive-oil/purchase-specification"]} />
    </ToolPage>
  );
}
