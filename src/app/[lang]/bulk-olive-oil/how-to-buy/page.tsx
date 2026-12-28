import type { Metadata } from "next";
import { Faq, Section, Steps, Ticks } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/bulk-olive-oil/how-to-buy";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function BulkBuyingPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.bulkBuying;
  const quote = contactHref(href, { interest: "bulk" });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: quote, label: t.common.requestQuote } }}
      cta={{ title: t.bulk.cta.title, text: t.bulk.cta.text, primary: { href: quote, label: t.common.requestQuote } }}
    >
      <Section id="process" eyebrow={t.bulk.process.eyebrow} title={t.bulk.process.title}>
        <Steps items={t.bulk.process.steps} />
      </Section>

      <Section id="export" tone="cream" eyebrow={t.home.export.eyebrow} title={c.exportTitle} lead={t.home.export.lead}>
        <Ticks items={t.home.export.features} />
      </Section>

      <Section id="questions" eyebrow={t.bulk.faq.eyebrow} title={t.bulk.faq.title}>
        <Faq items={[...t.bulk.faq.items, copy.homeExtra.faq.q2, copy.homeExtra.faq.q5]} />
      </Section>
    </SubPage>
  );
}
