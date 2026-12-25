import type { Metadata } from "next";
import { FactCards, InfoSection, Sources } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { ReserveOil } from "@/components/site/TopicTools";
import { HARVEST } from "@/content/market-news";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions/reserve-your-oil";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The season request: what the buyer needs and when, sent to the team with the contact form. */
export default async function ReserveOilPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.topics.reserve;
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#request", label: c.formTitle }} app>
      <InfoSection id="request" n={1} eyebrow={c.eyebrow} title={c.name}>
        <ReserveOil
          l={c}
          locale={locale}
          contact={{ bulk: contactHref(href, { interest: "bulk", topic: c.name }), orzeta: contactHref(href, { interest: "packaged", topic: c.name }), label: contactHref(href, { interest: "privateLabel", topic: c.name }) }}
        />
        <div className="fact-sources"><Sources items={[HARVEST.sources[0]]} /></div>
      </InfoSection>
      <InfoSection id="steps" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards numbered items={c.points} />
      </InfoSection>
      <InfoSection id="questions" n={3} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/harvest-watch", "/solutions/supply-planner", "/sample-box"]} />
    </ToolPage>
  );
}
