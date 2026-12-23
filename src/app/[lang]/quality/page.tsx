import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import acidityTitration from "@/assets/images/quality/acidity-titration.webp";
import gasChromatograph from "@/assets/images/quality/gas-chromatograph.webp";
import lotSamples from "@/assets/images/quality/lot-samples.webp";
import millTasting from "@/assets/images/quality/mill-tasting.webp";
import oilWeighing from "@/assets/images/quality/oil-weighing.webp";
import olivesReception from "@/assets/images/quality/olives-reception.webp";
import tankSampling from "@/assets/images/quality/tank-sampling.webp";
import tastingGlasses from "@/assets/images/quality/tasting-glasses.webp";
import handHarvest from "@/assets/images/mill-1.jpg";
import bottlingLine from "@/assets/images/site/bottling-line.webp";
import exportPort from "@/assets/images/site/export-port.webp";
import labTasting from "@/assets/images/site/lab-tasting.webp";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { Button, Heading, Tag, UxPage } from "@/components/site/ui";
import { EVOO_LIMITS, type LimitKey } from "@/content/catalog";
import { coverOf } from "@/content/covers";
import { seals, verifiers, type DocumentKey } from "@/content/evidence";
import { fill } from "@/content/copy";
import { alternates } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { rich } from "@/i18n/rich";
import { PrefillLink } from "@/components/forms/QuotePrefill";
import { getPageContext } from "@/lib/page-context";
import { linkName } from "@/lib/route-names";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: t.meta.quality.title,
    description: t.meta.quality.description,
    alternates: alternates(locale, "/quality"),
  };
}

/** The section's detail pages, at the foot of the opening photo, in the order of the page. */
const PAGES = ["/quality/traceability", "/quality/certifications", "/quality/laboratory"];

/** Where quality is made: these of the eight steps (by their place in the dictionary), each with its own photo. */
const MAKING = [
  { step: 0, photo: handHarvest },
  { step: 1, photo: olivesReception },
  { step: 2, photo: millTasting },
  { step: 5, photo: bottlingLine },
  { step: 6, photo: tastingGlasses },
];

/** The limits a buyer asks about first, under a photo of the analysis; the laboratory page has all eight. */
const limitPhotos: Partial<Record<LimitKey, StaticImageData>> = {
  acidity: acidityTitration,
  peroxide: oilWeighing,
  ethylEsters: gasChromatograph,
  defects: labTasting,
};

/** What buyers ask for with the dossier, beside the form. */
const DOCUMENTS: DocumentKey[] = ["coa", "organicCert", "originCert"];

/** Quality, traceability, certifications, laboratory, then the request form: documents are never downloaded here. */
export default async function QualityPage() {
  const { t, copy, names, href } = await getPageContext();
  const q = t.quality;
  const lab = copy.qualityLaboratory;
  const { verifyTitle, verifyText } = copy.qualityCertifications;
  const { note } = copy.business.quality;
  const docs = copy.qualityDocuments.items;
  const limits = EVOO_LIMITS.filter((l) => l.key in limitPhotos);
  const [, , , storing, , , , tracing] = q.process.steps;
  const shipping = t.home.journey.steps.at(-1)!;
  const journey = [
    { ...tracing!, photo: lotSamples },
    { ...storing!, photo: tankSampling },
    { title: shipping.step, text: shipping.text, photo: exportPort },
  ];
  // A document request fills in the subject of the form at the foot of this page.
  const request = (document: string) => fill(copy.contactTopics.document, { document });

  return (
    <UxPage className="ux-company">
      <header className="ux-hero ux-hero-home">
        <div className="co-hero co-hero-lab">
          <Image src={coverOf("/quality")} alt="" fill preload fetchPriority="high" sizes="100vw" placeholder="blur" />
          <div className="co-hero-words">
            <div>
              <h1 className="ux-eyebrow">{t.common.nav.quality}</h1>
              <p className="co-vision">{rich(copy.quality.vision)}</p>
            </div>
            <div className="co-hero-foot">
              <p className="co-commitment">{copy.quality.commitment}</p>
              <div className="ux-actions">
                <Button href="#request" label={docs.dossier.name} variant="light" />
                <Button href={href("/quality/trust-centre")} label={copy.routes.qualityTrust.name} variant="ghost-light" />
              </div>
            </div>
          </div>
          <ul className="co-offers">
            {PAGES.map((path) => (
              <li key={path}>
                <Link href={href(path)}>
                  {linkName(path, names).name} <i aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section id="process" className="co-section co-fit" aria-labelledby="process-title">
        <div className="co-head co-head-wide">
          <div>
            <Tag n={1}>{t.common.nav.quality}</Tag>
            <Heading id="process-title">{q.process.title}</Heading>
          </div>
        </div>
        <ol className="co-cards co-making">
          {MAKING.map(({ step, photo }) => (
            <li key={step}>
              <CompanyPhoto src={photo} sizes="(max-width: 900px) 45vw, 20vw" />
              <h3>{q.process.steps[step]!.title}</h3>
              <p className="co-text">{q.process.steps[step]!.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="traceability" className="co-section co-fit co-tinted" aria-labelledby="traceability-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{copy.qualityTraceability.eyebrow}</Tag>
            <Heading id="traceability-title">{copy.qualityTraceability.title}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{copy.qualityTraceability.lead}</p>
            <Button href={href("/quality/traceability")} label={copy.routes.qualityTraceability.name} variant="ghost" />
          </div>
        </div>
        <ul className="co-trace">
          {journey.map((part) => (
            <li key={part.title}>
              <CompanyPhoto src={part.photo} sizes="(max-width: 900px) 100vw, 32vw" />
              <h3>{part.title}</h3>
              <p className="co-text">{part.text}</p>
            </li>
          ))}
        </ul>
        <div className="co-mills">
          <h3>{copy.quality.millsTitle}</h3>
          <p className="co-text">{copy.quality.millsText}</p>
        </div>
      </section>

      <section id="certifications" className="co-section co-fit" aria-labelledby="certifications-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{copy.qualityCertifications.eyebrow}</Tag>
            <Heading id="certifications-title">{copy.quality.standardsTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{rich(copy.quality.standardsText)}</p>
            <Button href={href("/quality/certifications")} label={copy.routes.qualityCertifications.name} variant="ghost" />
          </div>
        </div>
        {/* The certification wall of the catalogue: every certificate is sent on request, never downloaded. */}
        <ul className="co-seals">
          {seals.map((e) => (
            <li key={e.id}>
              <Image src={e.seal!} alt="" sizes="150px" />
              <span>{e.name}</span>
            </li>
          ))}
        </ul>
        <div className="co-verify">
          <div>
            <h3 className="co-testers-title">{verifyTitle}</h3>
            <p className="co-text">{verifyText}</p>
          </div>
          <ul className="co-seals co-seals-three">
            {verifiers.map((e) => (
              <li key={e.id}>
                <Image src={e.seal!} alt="" sizes="150px" />
                <span>{e.name}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="co-seals-note">
          {note}{" "}
          <PrefillLink to="#request" prefill={{ subject: request(docs.dossier.name) }} className="co-ask">
            {copy.ui.requestDocument} <span aria-hidden="true">→</span>
          </PrefillLink>
        </p>
      </section>

      <section id="laboratory" className="co-section co-fit co-tinted" aria-labelledby="laboratory-title">
        <div className="co-head">
          <div>
            <Tag n={4}>{lab.eyebrow}</Tag>
            <Heading id="laboratory-title">{copy.quality.labsTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{rich(copy.quality.labsText)}</p>
            <Button href={href("/quality/laboratory")} label={copy.routes.qualityLaboratory.name} variant="ghost" />
          </div>
        </div>
        <h3 className="co-testers-title">{lab.tableTitle}</h3>
        <ul className="co-limits">
          {limits.map((l) => (
            <li key={l.key}>
              <CompanyPhoto src={limitPhotos[l.key]!} sizes="(max-width: 900px) 45vw, 24vw" />
              <h4>{lab.limits[l.key].name}</h4>
              <p className="co-limit">
                <bdi dir="ltr">
                  {l.limit} {l.unit && <small>{l.unit}</small>}
                </bdi>
              </p>
              <p className="co-text">{lab.limits[l.key].meaning}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* A document request only; the backend knows the sources home, contact and bulk. */}
      <QuoteSection
        source="contact"
        only="general"
        topic={q.cta.title}
        id="request"
        n={5}
        tag={copy.qualityDocuments.eyebrow}
        title={q.cta.title}
        text={q.cta.text}
        aside={
          <>
          <ul className="co-docs">
            {DOCUMENTS.map((key) => (
              <li key={key}>
                {/* Choosing a document writes it in the subject of the form beside. */}
                <PrefillLink to="#request" prefill={{ subject: request(docs[key].name) }}>
                  <strong>
                    {docs[key].name} <span aria-hidden="true">→</span>
                  </strong>
                  {docs[key].text}
                </PrefillLink>
              </li>
            ))}
          </ul>
          <div className="ux-actions">
            <Button href={href("/quality/documents")} label={copy.routes.qualityDocuments.name} variant="ghost-light" />
          </div>
          </>
        }
      />
    </UxPage>
  );
}
