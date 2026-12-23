import type { Metadata } from "next";
import { SampleBox } from "@/components/forms/SampleBox";
import { FactCards, InfoSection, Tips } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { NextPages } from "@/components/site/ToolPage";
import { grades, signatures } from "@/content/catalog";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/sample-box";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/**
 * The sample box: several oils sent together so a buyer can compare them. The team confirms the
 * contents, any cost and the delivery; no price is published.
 */
export default async function SampleBoxPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const b = copy.sampleBox;
  const oils = [
    ...grades.map((g) => ({ value: g.enquiry, label: t.bulk[g.key].title })),
    ...signatures.map((s) => ({ value: s.enquiry, label: t.packaged.collection[s.key].title })),
  ];

  return (
    <InfoPage
      path={PATH}
      ctx={ctx}
      eyebrow={b.eyebrow}
      title={b.title}
      lead={b.lead}
      actions={{ primary: { href: "#request", label: b.formTitle }, secondary: { href: href("/guides"), label: copy.routes.guides.name } }}
      end={{
        title: copy.guides.title,
        text: copy.guides.lead,
        primary: { href: href("/guides"), label: copy.routes.guides.name },
        secondary: { href: href("/solutions"), label: copy.routes.solutions.name },
      }}
    >
      <InfoSection id="how" n={1} eyebrow={b.eyebrow} title={b.stepsTitle}>
        <FactCards items={b.steps} numbered />
      </InfoSection>

      <InfoSection id="request" n={2} eyebrow={b.eyebrow} title={b.formTitle}>
        <div className="info-form">
          <SampleBox oils={oils} t={t.form} b={b} quantity={{ label: copy.quote.futureVolume, placeholder: copy.commercial.quantityPlaceholder }} />
        </div>
      </InfoSection>

      <InfoSection id="taste" n={3} eyebrow={b.eyebrow} title={b.tasteTitle}>
        <Tips items={b.taste} />
      </InfoSection>

      <NextPages ctx={ctx} n={4} pages={["/quality/laboratory", "/guides/olive-oil-analysis", "/bulk-olive-oil/how-to-buy"]} />
    </InfoPage>
  );
}
