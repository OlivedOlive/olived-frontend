import type { Metadata } from "next";
import Image from "next/image";
import bottlingLine from "@/assets/images/site/bottling-line.webp";
import labTasting from "@/assets/images/site/lab-tasting.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import millTanks from "@/assets/images/site/mill-tanks.webp";
import oliveWashing from "@/assets/images/site/olive-washing.webp";
import storageTanks from "@/assets/images/site/storage-tanks.webp";
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import iocLogo from "@/assets/images/certs/ioc-logo.png";
import onhLogo from "@/assets/images/certs/onh-logo.png";
import sgsLogo from "@/assets/images/certs/sgs-logo.svg";
import ttsLogo from "@/assets/images/certs/tts-logo.png";
import { Cards, Section } from "@/components/site/blocks";
import { DownloadCenter } from "@/components/site/commercial";
import { LotVerify } from "@/components/site/LotVerify";
import { SubPage } from "@/components/site/SubPage";
import { grades } from "@/content/catalog";
import { commercial } from "@/content/commercial";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/trust-centre";

/** The bodies that certify, verify or test the oil. Names are proper names, the same in every language. */
const BODIES = [
  { logo: iocLogo, name: "International Olive Council (IOC)" },
  { logo: onhLogo, name: "Office National de l'Huile (ONH)" },
  { logo: sgsLogo, name: "SGS" },
  { logo: ttsLogo, name: "TTS — Tunisian Testing Service" },
  { logo: certEuOrganic, name: "EU Organic" },
  { logo: certUsdaOrganic, name: "USDA Organic (NOP)" },
];
/** Real photographs from Sfax, in the order of the trustCentre captions c1…c6. */
const PHOTOS = [oliveWashing, millDecanters, storageTanks, millTanks, bottlingLine, labTasting];
const DOCS = ["coa", "organicCert", "originCert"] as const;
const MORE = ["/quality/certifications", "/quality/laboratory", "/quality/traceability", "/quality/documents"] as const;
const MORE_KEYS = { "/quality/certifications": "qualityCertifications", "/quality/laboratory": "qualityLaboratory", "/quality/traceability": "qualityTraceability", "/quality/documents": "qualityDocuments" } as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/**
 * The trust centre: one page with the evidence a buyer checks before ordering. Testimonials, case
 * studies, videos and lab reports join it when OLIVED provides them; no placeholders are shown.
 */
export default async function TrustCentrePage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.trustCentre;
  const request = (name: string) => contactHref(href, { topic: fill(copy.contactTopics.document, { document: name }) });
  const captions = [c.c1, c.c2, c.c3, c.c4, c.c5, c.c6];

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: "#verify", label: c.verifyTitle }, secondary: { href: "#documents", label: c.docsTitle } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: request(copy.qualityDocuments.items.dossier.name), label: copy.ui.requestDocument } }}
    >
      <Section id="certifications" eyebrow={c.eyebrow} title={c.certsTitle} lead={c.certsLead}>
        <ul className="trust-bodies">
          {BODIES.map((b) => (
            <li key={b.name}>
              <span className="trust-logo">
                <Image src={b.logo} alt="" sizes="120px" />
              </span>
              <strong>{b.name}</strong>
              <a href={request(b.name)}>
                {copy.ui.requestDocument} <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="mill" tone="cream" title={c.millTitle} lead={c.millLead}>
        <ul className="trust-photos">
          {PHOTOS.map((photo, i) => (
            <li key={captions[i]}>
              <Image src={photo} alt={captions[i]!} sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 31vw" placeholder="blur" />
              <span>{captions[i]}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="documents" title={c.docsTitle} lead={copy.commercial.downloadsLead}>
        <DownloadCenter
          catalogue={{ title: copy.commercial.catalogue, text: copy.commercial.catalogueText, href: commercial.catalogue.href, meta: `PDF · ${commercial.catalogue.size}` }}
          sheets={grades.map((g) => ({
            title: fill(copy.commercial.specSheet, { grade: t.bulk[g.key].title }),
            text: copy.commercial.specSheetText,
            href: commercial.specSheetHref(locale, g.slug),
            meta: "PDF · A4",
          }))}
          requests={DOCS.map((key) => ({
            title: copy.qualityDocuments.items[key].name,
            text: copy.qualityDocuments.items[key].text,
            href: request(copy.qualityDocuments.items[key].name),
          }))}
          labels={{ download: copy.commercial.download, request: copy.commercial.request, onRequest: copy.commercial.onRequestTitle }}
        />
      </Section>

      <Section id="verify" tone="cream" title={c.verifyTitle} lead={c.verifyText}>
        <LotVerify contactHref={href("/contact")} topic={c.verifyTopic} label={c.lotLabel} placeholder={c.lotPlaceholder} button={c.verifyButton} />
      </Section>

      <Section id="more" title={c.moreTitle}>
        <Cards
          columns={4}
          items={MORE.map((path) => ({ title: copy.routes[MORE_KEYS[path]].name, text: copy.routes[MORE_KEYS[path]].description, href: href(path) }))}
        />
      </Section>
    </SubPage>
  );
}
