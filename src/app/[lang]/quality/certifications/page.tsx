import type { Metadata } from "next";
import Image from "next/image";
import catalogueCover from "@/assets/images/site/catalogue-cover.webp";
import { SubPage } from "@/components/site/SubPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import { commercial } from "@/content/commercial";
import { fill } from "@/content/copy";
import { evidence, library, seals } from "@/content/evidence";
import { rich } from "@/i18n/rich";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/certifications";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/**
 * Certifications: the certificates of the catalogue (ISO 22000, organic, IOC, Bio, Halal), the official
 * control and the laboratories that verify each batch, and the documents. Certificates and documents are sent on
 * request; the catalogue is the one file to download on the whole site.
 */
export default async function CertificationsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityCertifications;
  const docs = copy.qualityDocuments;
  const { kinds } = copy.business.quality;
  const request = (document: string) => contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document }) });
  const dossier = request(docs.items.dossier.name);
  // The official control and the three independent laboratories: who checks each batch.
  const checkers = evidence.filter((e) => e.group === "control" || e.group === "testing");
  const text = (id: string) => (id in c.items ? c.items[id as keyof typeof c.items] : c.labs[id as keyof typeof c.labs]);

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={c.eyebrow}
      title={t.quality.certsLabel}
      lead={copy.routes.qualityCertifications.description}
      actions={{ primary: { href: dossier, label: t.quality.cta.title }, secondary: { href: "#catalogue", label: copy.commercial.catalogue } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: dossier, label: copy.ui.requestDocument } }}
    >
      <section id="certifications" className="co-section co-fit" aria-labelledby="certifications-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="certifications-title">{copy.quality.standardsTitle}</Heading>
          </div>
          <p className="co-lead">{rich(copy.quality.standardsText)}</p>
        </div>
        <ul className="co-cards co-bodies co-bodies-seals">
          {seals.map((e) => (
            <li key={e.id}>
              <span className="co-logo co-logo-seal">
                <Image src={e.seal!} alt="" sizes="150px" />
              </span>
              <h3>{kinds[e.group]}</h3>
              <p className="co-body-name">{e.name}</p>
              <p className="co-text">
                {text(e.id)}{" "}
                <span className="doc-state" data-state={e.status}>
                  {docs.states[e.status]}
                </span>
              </p>
              <a href={request(e.name)} className="co-ask" aria-label={`${copy.ui.requestDocument}: ${e.name}`}>
                {copy.ui.requestDocument} <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="verification" className="co-section co-fit co-tinted" aria-labelledby="verification-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{kinds.testing}</Tag>
            <Heading id="verification-title">{copy.quality.labsTitle}</Heading>
          </div>
          <p className="co-lead">{rich(copy.quality.labsText)}</p>
        </div>
        <ul className="co-checkers">
          {checkers.map((e) => (
            <li key={e.id}>
              <span className={`co-logo co-logo-${e.id}`}>{e.logo ? <Image src={e.logo} alt="" sizes="200px" /> : e.name}</span>
              <h3>{e.name}</h3>
              <p className="co-text">{text(e.id)}</p>
              {e.url && (
                <a href={e.url} target="_blank" rel="noopener" className="co-ask" aria-label={`${copy.ui.officialSource}: ${e.name} (${copy.ui.newTab})`}>
                  {copy.ui.officialSource} <span aria-hidden="true">↗</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section id="documents" className="co-section co-fit" aria-labelledby="documents-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{docs.eyebrow}</Tag>
            <Heading id="documents-title">{docs.title}</Heading>
          </div>
          <p className="co-lead">{docs.lead}</p>
        </div>
        <div className="co-library">
          <a id="catalogue" href={commercial.catalogue.href} download className="co-catalogue">
            <Image src={catalogueCover} alt="" sizes="(max-width: 900px) 40vw, 18vw" />
            <span>
              <strong>{copy.commercial.catalogue}</strong>
              <span className="co-text">{copy.commercial.catalogueText}</span>
              <span className="ux-button ux-button-primary">
                {copy.commercial.download} · PDF {commercial.catalogue.size} <span aria-hidden="true">↓</span>
              </span>
            </span>
          </a>
          <ul className="co-doclist">
            {library.map((d) => (
              <li key={d.key}>
                <div>
                  <h3>{docs.items[d.key].name}</h3>
                  <p className="co-text">{docs.items[d.key].text}</p>
                </div>
                <Button href={request(docs.items[d.key].name)} label={copy.commercial.request} variant="ghost" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SubPage>
  );
}
