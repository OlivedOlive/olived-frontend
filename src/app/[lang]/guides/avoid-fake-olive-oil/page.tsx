import type { Metadata } from "next";
import { FactCards, InfoSection, Sources } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { SupplierCheck } from "@/components/site/TopicTools";
import { IOC_STANDARD } from "@/content/ioc-limits";
import { FRAUD_SOURCES } from "@/content/topic-facts";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/guides/avoid-fake-olive-oil";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Ten checks before paying an olive oil supplier, as a list the buyer ticks. */
export default async function AvoidFakeOilPage() {
  const ctx = await getPageContext();
  const { copy, href } = ctx;
  const c = copy.topics.fake;
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#check", label: c.toolTitle }}>
      <InfoSection id="check" n={1} eyebrow={c.eyebrow} title={c.toolTitle}>
        <SupplierCheck l={c} askHref={contactHref(href, { interest: "general", topic: c.name })} />
      </InfoSection>
      <InfoSection id="signs" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards items={c.points} />
        <div className="fact-sources"><Sources items={[...FRAUD_SOURCES, IOC_STANDARD]} /></div>
      </InfoSection>
      <InfoSection id="questions" n={3} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={4} pages={["/quality/certificate-of-analysis", "/quality/grade-checker", "/market-prices"]} />
    </ToolPage>
  );
}
