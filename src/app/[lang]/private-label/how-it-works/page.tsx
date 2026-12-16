import type { Metadata } from "next";
import { Cards, Section, Steps } from "@/components/site/blocks";
import { StartPaths } from "@/components/site/StartPaths";
import { SubPage } from "@/components/site/SubPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/private-label/how-it-works";
const STUDIO = "/studio";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function PrivateLabelHowPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const p = t.privateLabel;
  const quote = contactHref(href, { interest: "privateLabel" });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.privateLabelHow.eyebrow}
      title={p.steps.title}
      lead={p.hero.lead}
      actions={{ primary: { href: quote, label: p.hero.quote }, secondary: { href: STUDIO, label: p.hero.studio } }}
      cta={{ title: p.cta.title, text: p.cta.text, primary: { href: quote, label: p.cta.quote }, secondary: { href: STUDIO, label: p.cta.studio } }}
    >
      <Section id="steps">
        <Steps items={p.steps.items} />
      </Section>

      <Section id="start" eyebrow={copy.business.start.label} title={copy.business.start.title}>
        <StartPaths />
      </Section>

      <Section id="why" tone="cream" eyebrow={p.why.eyebrow} title={p.why.title}>
        <Cards columns={4} items={p.why.items.map((i) => ({ title: i.title, text: i.text }))} />
      </Section>
    </SubPage>
  );
}
