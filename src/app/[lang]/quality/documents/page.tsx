import type { Metadata } from "next";
import Link from "next/link";
import type { StaticImageData } from "next/image";
import acidityTitration from "@/assets/images/quality/acidity-titration.webp";
import containerShip from "@/assets/images/quality/container-ship-sea.webp";
import harvestCrate from "@/assets/images/quality/harvest-crate.webp";
import oilVials from "@/assets/images/quality/oil-vials.webp";
import packedPallets from "@/assets/images/quality/packed-pallets.webp";
import qualityInspection from "@/assets/images/quality/quality-inspection.webp";
import exportPort from "@/assets/images/site/export-port.webp";
import oilPour from "@/assets/images/company/oil-pour.webp";
import orzetaTrio from "@/assets/images/site/orzeta-trio.webp";
import formatFlexitank from "@/assets/images/format-flexitank.jpg";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { SubPage } from "@/components/site/SubPage";
import { Heading, Tag } from "@/components/site/ui";
import { documentsIn, type DocumentCategory, type DocumentKey } from "@/content/evidence";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/documents";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Each document under a photo of what it records. */
const PHOTOS: Record<DocumentKey, StaticImageData> = {
  specSheet: oilVials,
  coa: acidityTitration,
  organicCert: harvestCrate,
  dossier: qualityInspection,
  originCert: exportPort,
  shippingDocs: containerShip,
  destinationDocs: packedPallets,
};

/** Pages that answer the questions behind the export documents: procedure, logistics, label rules. */
const EXPORT_GUIDES = [
  ["/bulk-olive-oil/how-to-buy", "bulkBuying", oilPour],
  ["/bulk-olive-oil/formats", "bulkFormats", formatFlexitank],
  ["/private-label/markets", "privateLabelMarkets", orzetaTrio],
] as const;

/**
 * The one document library, in two parts: certificates and technical documents (#technical, linked
 * from Quality) and export documentation (#export, linked from Global Export). Nothing is
 * downloaded here: each document shows its state and is sent on request.
 */
export default async function DocumentsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityDocuments;
  const request = (name: string) => contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document: name }) });

  const cards = (category: DocumentCategory) => (
    <ol className={`co-cards co-making co-paper ${category === "technical" ? "co-four" : "co-three"}`}>
      {documentsIn(category).map((doc) => {
        const { name, text } = c.items[doc.key];
        return (
          <li key={doc.key}>
            <CompanyPhoto src={PHOTOS[doc.key]} sizes="(max-width: 900px) 45vw, 25vw" />
            <h3>{name}</h3>
            <p className="co-text">{text}</p>
            <span className="doc-state" data-state={doc.status}>
              {c.states[doc.status]}
            </span>
            <a href={request(name)} className="co-ask" aria-label={`${copy.ui.requestDocument}: ${name}`}>
              {copy.ui.requestDocument} <span aria-hidden="true">→</span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: "#technical", label: c.categories.technical.name }, secondary: { href: "#export", label: c.categories.export.name } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: request(c.items.dossier.name), label: copy.ui.requestDocument } }}
    >
      <section id="technical" className="co-section co-fit" aria-labelledby="technical-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="technical-title">{c.categories.technical.name}</Heading>
          </div>
          <p className="co-lead">{c.categories.technical.text}</p>
        </div>
        {cards("technical")}
      </section>

      <section id="export" className="co-section co-fit co-tinted" aria-labelledby="export-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{t.common.nav.export}</Tag>
            <Heading id="export-title">{c.categories.export.name}</Heading>
          </div>
          <p className="co-lead">{c.categories.export.text}</p>
        </div>
        {cards("export")}
        <ul className="co-guides">
          {EXPORT_GUIDES.map(([path, key, photo]) => (
            <li key={path}>
              <Link href={href(path)}>
                <CompanyPhoto src={photo} sizes="130px" />
                <span>
                  <strong>
                    {copy.routes[key].name} <i aria-hidden="true">→</i>
                  </strong>
                  <span className="co-text">{copy.routes[key].description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </SubPage>
  );
}
