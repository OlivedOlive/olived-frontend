import type { Metadata } from "next";
import { BottlingCompare } from "@/components/site/BottlingCompare";
import { InfoSection, Sources } from "@/components/site/FactBlocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { BOTTLED } from "@/content/trade-facts";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/private-label/bottle-at-origin";
const ASPECTS = ["work", "freight", "money", "change", "origin"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: bulk oil bottled at home against oil bottled in Tunisia, per bottle, then beyond the price. */
export default async function BottleAtOriginPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.bottling;
  const eyebrow = copy.labelChecker.eyebrow;
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#compare", label: c.planTitle }} app>
      <InfoSection id="compare" n={1} eyebrow={eyebrow} title={c.title}>
        <BottlingCompare l={c} currencyLabel={copy.landedCost.currency} locale={locale} quoteHref={contactHref(href, { interest: "privateLabel", topic: copy.routes.bottling.name })} />
      </InfoSection>
      <InfoSection id="beyond" n={2} eyebrow={eyebrow} title={c.compareTitle} tinted>
        <div className="cmp-scroll">
          <table className="price-table fact-table">
            <thead>
              <tr><td /><th scope="col">{c.home}</th><th scope="col">{c.there}</th></tr>
            </thead>
            <tbody>
              {ASPECTS.map((k) => {
                const [label, home, there] = c.aspects[k];
                return (
                  <tr key={k}><th scope="row">{label}</th><td data-label={c.home}>{home}</td><td data-label={c.there}>{there}</td></tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </InfoSection>
      <InfoSection id="figures" n={3} eyebrow={eyebrow} title={c.factTitle} lead={c.factText}>
        <ul className="tn-figures fact-figures-2">
          <li><strong dir="ltr">{pct.format(BOTTLED.volume / 100)}</strong><span>{c.facts.volume}</span></li>
          <li><strong dir="ltr">{pct.format(BOTTLED.value / 100)}</strong><span>{c.facts.value}</span></li>
        </ul>
        <div className="fact-sources"><Sources items={[BOTTLED.source]} /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/private-label/packaging", "/private-label/organic", "/solutions/landed-cost"]} />
    </ToolPage>
  );
}
