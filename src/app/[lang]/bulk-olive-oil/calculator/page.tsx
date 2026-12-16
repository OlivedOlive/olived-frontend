import type { Metadata } from "next";
import { Cards, Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { VolumeCalculator } from "@/components/site/VolumeCalculator";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/bulk-olive-oil/calculator";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tools: volume, unit, carton, pallet and container estimates for planning an order. */
export default async function BulkCalculatorPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.calculator;
  const quote = contactHref(href, { interest: "bulk", topic: fill(copy.contactTopics.quote, { product: c.title }) });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.bulk.cta.title, text: t.bulk.cta.text, primary: { href: quote, label: t.common.requestQuote } }}
    >
      <Section id="calculator">
        <VolumeCalculator l={c} locale={locale} formats={t.bulk.formats.items.map((f) => f.name)} quoteHref={quote} />
      </Section>

      <Section id="more" tone="cream" title={c.s2Title}>
        <Cards
          columns={2}
          items={[
            { title: copy.routes.bulkFormats.name, text: copy.routes.bulkFormats.description, href: href("/bulk-olive-oil/formats") },
            { title: copy.routes.bulkBuying.name, text: copy.routes.bulkBuying.description, href: href("/bulk-olive-oil/how-to-buy") },
          ]}
        />
      </Section>
    </SubPage>
  );
}
