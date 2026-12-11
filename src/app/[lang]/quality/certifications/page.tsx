import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import iocLogo from "@/assets/images/certs/ioc-logo.png";
import onhLogo from "@/assets/images/certs/onh-logo.png";
import sgsLogo from "@/assets/images/certs/sgs-logo.svg";
import ttsLogo from "@/assets/images/certs/tts-logo.png";
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import { Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { certifications, laboratories } from "@/content/catalog";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/quality/certifications";
const LOGOS: Partial<Record<string, StaticImageData>> = {
  ioc: iocLogo, onh: onhLogo, euOrganic: certEuOrganic, usdaOrganic: certUsdaOrganic, sgs: sgsLogo, tts: ttsLogo,
};

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

function Body({ id, name, text, url, newTab }: { id: string; name: string; text: string; url: string | null; newTab: string }) {
  const logo = LOGOS[id];
  return (
    <li className="s-cert">
      <div className="s-cert-logo">{logo ? <Image src={logo} alt="" sizes="96px" /> : <span aria-hidden="true">{name.slice(0, 3)}</span>}</div>
      <div>
        <h3>
          {url ? (
            <a href={url} target="_blank" rel="noopener noreferrer">
              {name}
              <span className="sr-only"> ({newTab})</span>
            </a>
          ) : (
            name
          )}
        </h3>
        <p>{text}</p>
      </div>
    </li>
  );
}

export default async function CertificationsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.qualityCertifications;
  const dossier = contactHref(href, { topic: fill(copy.contactTopics.document, { document: copy.qualityDocuments.items.dossier.name }) });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: dossier, label: t.quality.cta.title } }}
      cta={{ title: t.quality.cta.title, text: t.quality.cta.text, primary: { href: dossier, label: copy.ui.requestDocument } }}
    >
      <Section id="certifications" title={t.quality.certsLabel}>
        <ul className="s-certs">
          {certifications.map((x) => <Body key={x.id} id={x.id} name={x.name} text={c.items[x.id]} url={x.url} newTab={copy.ui.newTab} />)}
        </ul>
      </Section>

      <Section id="laboratories" tone="cream" title={c.labsTitle} lead={t.quality.lab.title}>
        <ul className="s-certs">
          {laboratories.map((x) => <Body key={x.id} id={x.id} name={x.name} text={c.labs[x.id]} url={x.url} newTab={copy.ui.newTab} />)}
        </ul>
      </Section>
    </SubPage>
  );
}
