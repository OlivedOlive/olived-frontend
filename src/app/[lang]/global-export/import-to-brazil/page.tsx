import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { BRAZIL, TOPICS_CHECKED_ON } from "@/content/topic-facts";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/import-to-brazil";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** What a Brazilian importer of Tunisian olive oil prepares. The Portuguese text of this page is Brazilian. */
export default async function ImportToBrazilPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.topics.brazil;
  const date = (day: string) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(day));
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#steps", label: c.pointsTitle }}>
      <InfoSection id="figures" n={1} eyebrow={c.eyebrow} title={c.dataTitle} lead={fill(copy.topics.checked, { date: date(TOPICS_CHECKED_ON) })}>
        <ul className="tn-figures fact-figures">
          <li><strong dir="ltr">{new Intl.NumberFormat(locale, { style: "percent" }).format(BRAZIL.dutyPercent / 100)}</strong><span>{c.figures.duty}</span></li>
          <li><strong dir="ltr">{new Intl.NumberFormat(locale).format(BRAZIL.importsTonnes)}</strong><span>{c.figures.imports}</span></li>
          <li><strong dir="ltr">{BRAZIL.code}</strong><span>{c.figures.code}</span></li>
        </ul>
        <div className="fact-sources"><Sources items={BRAZIL.sources} /></div>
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
      <NextPages ctx={ctx} n={5} pages={["/global-export/brazil", "/private-label/markets/br", "/solutions/landed-cost"]} />
    </ToolPage>
  );
}
