import type { Metadata } from "next";
import { InfoSection, Tips } from "@/components/site/FactBlocks";
import { PriceBoxCode } from "@/components/site/PriceBoxCode";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/price-box";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** For magazines, blogs and associations: the code that shows the olive oil prices on their own website. */
export default async function PriceBoxPage() {
  const ctx = await getPageContext();
  const { t, copy, locale } = ctx;
  const c = copy.priceBox;
  const eyebrow = copy.importDuties.eyebrow;
  return (
    <ToolPage ctx={ctx} path={PATH} block={{ ...c, eyebrow }} anchor={{ href: "#code", label: c.copyCode }} app>
      <InfoSection id="code" n={1} eyebrow={eyebrow} title={copy.routes.priceBox.name}>
        <PriceBoxCode l={c} locale={locale} languageLabel={t.common.language} />
      </InfoSection>
      <InfoSection id="rules" n={2} eyebrow={eyebrow} title={c.rulesTitle} tinted>
        <Tips items={c.rules} />
      </InfoSection>
      <NextPages ctx={ctx} n={3} pages={["/market-prices", "/market-report", "/price-alert"]} />
    </ToolPage>
  );
}
