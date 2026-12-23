import type { Metadata } from "next";
import { FactCards, InfoSection, Sources } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { USA } from "@/content/trade-facts";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/import-to-usa";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** What a US importer of Tunisian olive oil prepares, each step with its official source. */
export default async function ImportToUsaPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const c = copy.usaImport;
  const eyebrow = copy.importDuties.eyebrow;
  const n = new Intl.NumberFormat(locale);
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#steps", label: c.stepsTitle }}>
      <InfoSection id="steps" n={1} eyebrow={eyebrow} title={c.stepsTitle}>
        <FactCards numbered items={c.steps.map((s, i) => ({ ...s, source: USA.steps[i] }))} />
      </InfoSection>
      <InfoSection id="duty" n={2} eyebrow={eyebrow} title={c.dutyTitle} tinted>
        <div className="fact-split">
          <p className="co-text">{c.dutyText}</p>
          <p className="tool-ok">{c.dutyNote}</p>
        </div>
        <div className="fact-sources"><Sources items={[{ name: `${c.duty} · 1509.20`, url: USA.tariff.url }, USA.dutyNotice]} /></div>
      </InfoSection>
      <InfoSection id="figures" n={3} eyebrow={eyebrow} title={c.figuresTitle}>
        <ul className="tn-figures fact-figures">
          <li><strong dir="ltr">{n.format(USA.exportsTonnes)}</strong><span>{c.figures.exports}</span></li>
          <li><strong dir="ltr">{pct.format(USA.growth / 100)}</strong><span>{c.figures.growth}</span></li>
          <li><strong dir="ltr">{pct.format(USA.bottledGrowth / 100)}</strong><span>{c.figures.bottled}</span></li>
        </ul>
        <div className="fact-sources"><Sources items={[USA.source]} /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/global-export/united-states", "/private-label/markets/us", "/solutions/landed-cost"]} />
    </ToolPage>
  );
}
