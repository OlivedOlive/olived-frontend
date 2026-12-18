import type { Metadata } from "next";
import harvestCrate from "@/assets/images/quality/harvest-crate.webp";
import containerShip from "@/assets/images/quality/container-ship-sea.webp";
import lotSamples from "@/assets/images/quality/lot-samples.webp";
import olivesReception from "@/assets/images/quality/olives-reception.webp";
import packedPallets from "@/assets/images/quality/packed-pallets.webp";
import tastingGlasses from "@/assets/images/quality/tasting-glasses.webp";
import millDecanter from "@/assets/images/company/mill-decanter.webp";
import oilSeparator from "@/assets/images/company/oil-separator.webp";
import tanksPolished from "@/assets/images/company/tanks-polished.webp";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import bottlingLine from "@/assets/images/site/bottling-line.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import storageTanks from "@/assets/images/site/storage-tanks.webp";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { SubPage } from "@/components/site/SubPage";
import { Heading, Tag } from "@/components/site/ui";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/traceability";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The eight steps of the process, in the order of the dictionary, each with the photo of its step. */
const stepPhotos = [harvestLadder, olivesReception, millDecanter, storageTanks, oilSeparator, bottlingLine, tastingGlasses, lotSamples];

/**
 * Traceability, from the catalogue 2026: one source from the grove to the shipment, the eight
 * controlled steps, and the commitment and standards behind them.
 */
export default async function TraceabilityPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityTraceability;
  const steps = t.quality.process.steps;
  const shipment = t.home.journey.steps.at(-1)!;
  const dossier = contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document: copy.qualityDocuments.items.dossier.name }) });

  const source = [
    { title: c.source.harvested, text: steps[0]!.text, photo: harvestCrate },
    { title: c.source.crushed, text: steps[2]!.text, photo: millDecanters },
    { title: c.source.packaged, text: steps[5]!.text, photo: packedPallets },
    { title: c.source.delivered, text: shipment.text, photo: containerShip },
  ];

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: dossier, label: copy.ui.requestDocument } }}
    >
      <section id="source" className="co-section co-fit" aria-labelledby="source-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.chainTitle}</Tag>
            <Heading id="source-title">{c.sourceTitle}</Heading>
          </div>
          <p className="co-lead">{c.sourceText}</p>
        </div>
        <ol className="co-cards co-making co-four">
          {source.map((part) => (
            <li key={part.title}>
              <CompanyPhoto src={part.photo} sizes="(max-width: 900px) 45vw, 24vw" />
              <h3>{part.title}</h3>
              <p className="co-text">{part.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="process" className="co-section co-fit co-tinted" aria-labelledby="process-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{t.quality.process.eyebrow}</Tag>
            <Heading id="process-title">{t.quality.process.title}</Heading>
          </div>
          <p className="co-lead">{t.quality.process.lead}</p>
        </div>
        <ol className="co-steps8">
          {steps.map((step, i) => (
            <li key={step.title}>
              <CompanyPhoto src={stepPhotos[i]!} sizes="(max-width: 900px) 45vw, 24vw" />
              <h3>
                <span>{String(i + 1).padStart(2, "0")}</span> {step.title}
              </h3>
              <p className="co-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="commitment" className="co-section co-fit" aria-labelledby="commitment-title">
        <div className="co-commit">
          <CompanyPhoto src={tanksPolished} sizes="(max-width: 900px) 100vw, 40vw" />
          <div>
            <Tag n={3}>{c.commitTitle}</Tag>
            <Heading id="commitment-title">{c.promise}</Heading>
            <ul className="co-chips">
              {c.commitments.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3 className="co-testers-title">{c.standardsTitle}</h3>
            <ol className="co-checks">
              {c.standards.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </SubPage>
  );
}
