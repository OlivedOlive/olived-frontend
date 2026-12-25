import type { Metadata } from "next";
import { FactCards, InfoSection, Sources, Tips } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { CarbonEstimate } from "@/components/site/TopicTools";
import { TUNISIA } from "@/content/buyer-tools";
import { fill } from "@/content/copy";
import { CARBON } from "@/content/topic-facts";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/carbon-footprint";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The published carbon footprint of Tunisian olive oil, with an estimate for an order. Not a measurement of OLIVED's oil. */
export default async function CarbonFootprintPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.topics.carbon;
  const n = new Intl.NumberFormat(locale);
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#estimate", label: c.toolTitle }} app>
      <InfoSection id="estimate" n={1} eyebrow={c.eyebrow} title={c.name}>
        <CarbonEstimate l={c} locale={locale} askHref={contactHref(href, { interest: "general", topic: c.name })} />
        <div className="fact-sources"><Sources items={[CARBON.source, TUNISIA.source]} /></div>
      </InfoSection>
      <InfoSection id="reading" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards items={c.points} />
      </InfoSection>
      <InfoSection id="tips" n={3} eyebrow={c.eyebrow} title={copy.guides.tipsTitle}>
        <Tips items={c.tips} />
      </InfoSection>
      <InfoSection id="questions" n={4} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq.map((x) => ({ q: x.q, a: fill(x.a, { area: n.format(TUNISIA.areaHa), irrigated: n.format(TUNISIA.irrigatedHa) }) }))} />
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/maison/groves-and-mill", "/private-label/eu-packaging-rules", "/bulk-olive-oil/container-planner"]} />
    </ToolPage>
  );
}
