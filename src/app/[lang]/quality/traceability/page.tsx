import type { Metadata } from "next";
import { Section, Steps } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/traceability";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function TraceabilityPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityTraceability;
  const journey = t.home.journey;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.home.cta.title, text: t.home.cta.text, primary: { href: contactHref(href, {}), label: t.common.requestQuote } }}
    >
      <Section id="chain" title={c.chainTitle} lead={t.home.fullbleed.title}>
        <Steps items={journey.steps.map((s) => ({ title: s.step, fact: s.fact, text: s.text }))} />
      </Section>

      <Section id="process" tone="cream" eyebrow={t.quality.process.eyebrow} title={t.quality.process.title} lead={t.quality.process.lead}>
        <Steps items={t.quality.process.steps} />
      </Section>
    </SubPage>
  );
}
