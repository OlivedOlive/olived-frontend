import type { Metadata } from "next";
import { SampleBox } from "@/components/forms/SampleBox";
import millTasting from "@/assets/images/quality/mill-tasting.webp";
import labTasting from "@/assets/images/site/lab-tasting.webp";
import oilSampling from "@/assets/images/company/oil-sampling.webp";
import lotSamples from "@/assets/images/quality/lot-samples.webp";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { Heading, Tag } from "@/components/site/ui";
import { SubPage } from "@/components/site/SubPage";
import { grades, signatures } from "@/content/catalog";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/sample-box";

/** Choose the oils, we confirm the box, taste and compare. */
const STEP_PHOTOS = [lotSamples, oilSampling, labTasting];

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
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={b.eyebrow}
      title={b.title}
      lead={b.lead}
      actions={{ primary: { href: "#request", label: b.formTitle }, secondary: { href: href("/guides"), label: copy.routes.guides.name } }}
      cta={{
        title: copy.guides.title,
        text: copy.guides.lead,
        primary: { href: href("/guides"), label: copy.routes.guides.name },
        secondary: { href: href("/solutions"), label: copy.routes.solutions.name },
      }}
    >
      <section id="how" className="co-section co-fit" aria-labelledby="how-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{b.eyebrow}</Tag>
            <Heading id="how-title">{b.stepsTitle}</Heading>
          </div>
        </div>
        <ol className="co-cards co-making co-three">
          {b.steps.map((step, i) => (
            <li key={step.title}>
              <CompanyPhoto src={STEP_PHOTOS[i]!} sizes="(max-width: 900px) 100vw, 32vw" />
              <h3>
                <span className="co-num-inline">{String(i + 1).padStart(2, "0")}</span> {step.title}
              </h3>
              <p className="co-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="request" className="co-section co-fit co-tinted" aria-labelledby="request-title">
        <div className="ux-sample-grid ux-lead-grid">
          <div>
            <Tag n={2}>{b.eyebrow}</Tag>
            <Heading id="request-title">{b.formTitle}</Heading>
            <p className="co-lead">{b.lead}</p>
          </div>
          <SampleBox oils={oils} t={t.form} b={b} quantity={{ label: copy.quote.futureVolume, placeholder: copy.commercial.quantityPlaceholder }} />
        </div>
      </section>

      <section id="taste" className="co-section co-fit" aria-labelledby="taste-title">
        <div className="co-commit co-commit-flip">
          <CompanyPhoto src={millTasting} sizes="(max-width: 900px) 100vw, 40vw" />
          <div>
            <Tag n={3}>{b.eyebrow}</Tag>
            <Heading id="taste-title">{b.tasteTitle}</Heading>
            <ol className="co-checks co-tips">
              {b.taste.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </SubPage>
  );
}
