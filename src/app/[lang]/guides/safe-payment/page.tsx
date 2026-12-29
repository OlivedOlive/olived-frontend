import type { Metadata } from "next";
import { FactCards, InfoSection, Sources } from "@/components/site/FactBlocks";
import { Faq, Table } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { SupplierCheck } from "@/components/site/TopicTools";
import { INVOICE_FRAUD_SOURCES, PAYMENT_SOURCES } from "@/content/topic-facts";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/guides/safe-payment";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/**
 * How a first order is paid and how to avoid invoice fraud. General information: which terms OLIVED
 * offers is stated in each quote, never here.
 */
export default async function SafePaymentPage() {
  const ctx = await getPageContext();
  const { copy, href } = ctx;
  const c = copy.topics.payment;
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#check", label: c.toolTitle }}>
      <InfoSection id="ways" n={1} eyebrow={c.eyebrow} title={c.waysTitle}>
        <Table caption={c.waysTitle} head={c.head} rows={c.ways} note={c.waysNote} />
        <div className="fact-sources"><Sources items={PAYMENT_SOURCES} /></div>
      </InfoSection>
      <InfoSection id="steps" n={2} eyebrow={c.eyebrow} title={c.stepsTitle} tinted>
        <FactCards items={c.steps} numbered />
      </InfoSection>
      <InfoSection id="check" n={3} eyebrow={c.eyebrow} title={c.toolTitle}>
        <SupplierCheck send={false} l={{ ...c, done: copy.topics.fake.done, reset: copy.topics.fake.reset }} askHref={contactHref(href, { interest: "general", topic: c.name })} />
      </InfoSection>
      <InfoSection id="signs" n={4} eyebrow={c.eyebrow} title={c.signsTitle} tinted>
        <FactCards items={c.signs} />
        <div className="fact-sources"><Sources items={INVOICE_FRAUD_SOURCES} /></div>
      </InfoSection>
      <InfoSection id="questions" n={5} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={6} pages={["/guides/avoid-fake-olive-oil", "/guides/incoterms-for-olive-oil", "/sample-box"]} />
    </ToolPage>
  );
}
