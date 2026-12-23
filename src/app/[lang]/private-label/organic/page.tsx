import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { BOTTLED } from "@/content/trade-facts";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/private-label/organic";
const PAPERS = ["eu", "us", "other"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Organic extra virgin olive oil under the buyer's brand: what comes with it and the papers of each market. */
export default async function OrganicLabelPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.organicLabel;
  const eyebrow = copy.labelChecker.eyebrow;
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const quote = contactHref(href, { interest: "privateLabel", grade: "Organic", topic: copy.routes.organicLabel.name });
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#offer", label: c.offerTitle }}>
      <InfoSection id="offer" n={1} eyebrow={eyebrow} title={c.offerTitle}>
        <FactCards items={c.offer} />
      </InfoSection>
      <InfoSection id="papers" n={2} eyebrow={eyebrow} title={c.papersTitle} tinted>
        <FactCards items={PAPERS.map((k) => ({ title: c.papers[k][0]!, text: c.papers[k][1]! }))} />
      </InfoSection>
      <InfoSection id="start" n={3} eyebrow={eyebrow} title={c.stepsTitle}>
        <Tips items={c.steps} />
        <div className="ux-actions fact-sources">
          <a className="ux-button ux-button-primary" href={quote}><span>{c.quote}</span><i aria-hidden="true">→</i></a>
        </div>
      </InfoSection>
      <InfoSection id="figures" n={4} eyebrow={eyebrow} title={c.factTitle} tinted>
        <ul className="tn-figures fact-figures-1">
          <li><strong dir="ltr">{pct.format(BOTTLED.organicVolume / 100)}</strong><span>{c.factText}</span></li>
        </ul>
        <div className="fact-sources"><Sources items={[BOTTLED.source]} /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/buyers/organic", "/bulk-olive-oil/organic-extra-virgin", "/private-label/bottle-at-origin"]} />
    </ToolPage>
  );
}
