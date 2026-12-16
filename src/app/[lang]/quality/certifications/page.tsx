import type { Metadata } from "next";
import { Section } from "@/components/site/blocks";
import { ProofTable } from "@/components/site/ProofTable";
import { SubPage } from "@/components/site/SubPage";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/certifications";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/**
 * Recognitions, official controls, certifications, tests and registrations, each named for what it
 * is, with the state of its document (src/content/evidence.ts).
 */
export default async function CertificationsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const dossier = contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document: copy.qualityDocuments.items.dossier.name }) });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.qualityCertifications.eyebrow}
      title={copy.business.quality.title}
      lead={copy.routes.qualityCertifications.description}
      actions={{ primary: { href: dossier, label: t.quality.cta.title } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: dossier, label: copy.ui.requestDocument } }}
    >
      <Section id="certifications" title={t.quality.certsLabel}>
        <ProofTable detail />
      </Section>
    </SubPage>
  );
}
