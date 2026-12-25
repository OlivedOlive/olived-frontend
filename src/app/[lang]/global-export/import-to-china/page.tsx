import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { CHINA, TOPICS_CHECKED_ON } from "@/content/topic-facts";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/import-to-china";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** China's 0% duty on Tunisian olive oil, by customs code, and the steps for an importer. */
export default async function ImportToChinaPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.topics.china;
  const date = (day: string) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(day));
  const rate = new Intl.NumberFormat(locale, { style: "percent" }).format(CHINA.ratePercent / 100);
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#duty", label: c.dataTitle }}>
      <InfoSection id="duty" n={1} eyebrow={c.eyebrow} title={c.dataTitle} lead={fill(copy.topics.checked, { date: date(TOPICS_CHECKED_ON) })}>
        <div className="cmp-scroll">
          <table className="price-table price-table-world">
            <thead><tr><th scope="col">{c.columns.code}</th><th scope="col">{c.columns.oil}</th><th scope="col">{c.columns.rate}</th></tr></thead>
            <tbody>
              {CHINA.codes.map((code, i) => (
                <tr key={code}>
                  <th scope="row"><bdi dir="ltr">{code}</bdi></th>
                  <td>{c.codes[i]}</td>
                  <td><b dir="ltr">{rate}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="fact-sources"><Sources items={CHINA.sources} /></div>
      </InfoSection>
      <InfoSection id="steps" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards numbered items={c.points} />
      </InfoSection>
      <InfoSection id="tips" n={3} eyebrow={c.eyebrow} title={copy.guides.tipsTitle}>
        <Tips items={c.tips} />
      </InfoSection>
      <InfoSection id="questions" n={4} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/private-label/label-checker", "/solutions/landed-cost", "/quality/documents"]} />
    </ToolPage>
  );
}
