import type { Metadata } from "next";
import Image from "next/image";
import iocLogo from "@/assets/images/certs/ioc-logo.png";
import onhLogo from "@/assets/images/certs/onh-logo.png";
import sgsLogo from "@/assets/images/certs/sgs-logo.svg";
import ttsLogo from "@/assets/images/certs/tts-logo.png";
import heritage from "@/assets/images/heritage.jpg";
import laboratory from "@/assets/images/laboratory.jpg";
import mill1 from "@/assets/images/mill-1.jpg";
import mill2 from "@/assets/images/mill-2.jpg";
import mill3 from "@/assets/images/mill-3.jpg";
import mill4 from "@/assets/images/mill-4.jpg";
import { Steps } from "@/components/site/blocks";
import { SectionIndex } from "@/components/site/SectionIndex";
import { Band, Button, Closing, Hero, Tiles, UxPage } from "@/components/site/ui";
import { MillCarousel } from "@/components/widgets/MillCarousel";
import { certifications } from "@/content/catalog";
import { coverOf } from "@/content/covers";
import { alternates, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { rich } from "@/i18n/rich";
import { contactHref, getPageContext } from "@/lib/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: t.meta.quality.title,
    description: t.meta.quality.description,
    alternates: alternates(locale, "/quality"),
  };
}

const millImages = [mill1, mill2, mill3, mill4];

// As listed in the 2026 catalogue. Names stay as they appear on the certificates.
const fdaBadge: Record<Locale, string> = {
  en: "FDA-registered facility",
  fr: "Site enregistré FDA",
  de: "FDA-registrierter Betrieb",
  es: "Instalación registrada en la FDA",
  it: "Stabilimento registrato FDA",
  pt: "Instalação registada na FDA",
  nl: "FDA-geregistreerde vestiging",
  tr: "FDA kayıtlı tesis",
  ar: "منشأة مسجّلة لدى FDA",
  ja: "FDA登録施設",
  ru: "Предприятие зарегистрировано в FDA",
  "zh-Hant": "FDA註冊工廠",
  ko: "FDA 등록 시설",
};

const complianceNames = ["ISO 22000", "EU Organic", "USDA Organic", "IOC Compliance", "Halal"];

/**
 * Quality: how OLIVED guarantees its oil. The controlled process, the laboratories, the
 * certifications, the partner mills, then the section's detail pages and the dossier request.
 */
export default async function QualityPage() {
  const ctx = await getPageContext();
  const { locale, t, copy, href } = ctx;
  const q = t.quality;
  const millSlides = millImages.map((src, i) => ({ src, alt: q.mills.slides[i] }));
  const dossier = contactHref(href, { topic: q.cta.title });

  return (
    <UxPage>
      <Hero
        size="main"
        image={coverOf("/quality")}
        tag={q.hero.eyebrow}
        title={q.hero.title}
        lead={q.hero.lead}
        actions={[
          { href: dossier, label: q.cta.title },
          { href: href("/quality/trust-centre"), label: copy.routes.qualityTrust.name },
          { href: href("/quality/certifications"), label: copy.routes.qualityCertifications.name },
        ]}
        aside={
          <div className="ux-logos">
            <span>
              <Image src={iocLogo} alt="International Olive Council" />
            </span>
            <span>
              <Image src={onhLogo} alt="Office National de l'Huile (ONH)" />
            </span>
            {/* Text, not the FDA logo: the agency does not allow its logo to be used by registered firms. */}
            <span>{fdaBadge[locale]}</span>
          </div>
        }
      />

      {/* 01 — the controlled process */}
      <Band
        id="process"
        n={1}
        tag={q.process.eyebrow}
        title={q.process.title}
        lead={q.process.lead}
        side={<Button href={href("/quality/traceability")} label={copy.routes.qualityTraceability.name} variant="ghost" />}
      >
        <div data-rv>
          <Steps items={q.process.steps} />
        </div>
      </Band>

      {/* 02 — the laboratories */}
      <Band id="laboratory" n={2} tone="card" tag={q.lab.eyebrow} title={copy.routes.qualityLaboratory.name}>
        <div className="ux-feature" data-rv>
          <div className="ux-feature-media">
            <Image src={laboratory} alt={q.lab.imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <div>
              <h3>{q.lab.title}</h3>
              <p>{rich(q.lab.text)}</p>
            </div>
            <div className="ux-logos">
              <span>
                <Image src={sgsLogo} alt="SGS" />
              </span>
              {/* TODO: Oléa Conseil logo not sourced yet — shown as a wordmark until the file is provided. */}
              <span>Oléa Conseil</span>
              <span>
                <Image src={ttsLogo} alt="TTS — Tunisian Testing Service, Monastir" />
              </span>
            </div>
            <div className="ux-actions">
              <Button href={href("/quality/laboratory")} label={copy.routes.qualityLaboratory.name} />
              <Button href={href("/quality/documents")} label={copy.routes.qualityDocuments.name} variant="ghost" />
            </div>
          </div>
        </div>
      </Band>

      {/* 03 — certifications */}
      <Band
        id="certifications"
        n={3}
        tag={q.certsLabel}
        title={copy.qualityCertifications.title}
        lead={copy.qualityCertifications.lead}
        side={<Button href={href("/quality/certifications")} label={copy.routes.qualityCertifications.name} variant="ghost" />}
      >
        {/* NOTE: the organic certifications need a certificate number, certifying body and validity date before publication. */}
        <Tiles
          columns={3}
          items={certifications.map((c) => ({ title: c.name, text: copy.qualityCertifications.items[c.id], href: c.url, external: true }))}
        />
        <ul className="s-chips" aria-label={q.certsLabel} data-rv>
          {complianceNames.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </Band>

      {/* 04 — partner mills */}
      <Band id="mills" n={4} tone="dark" tag={q.mills.eyebrow} title={q.mills.title} lead={rich(q.mills.lead)}>
        <div data-rv className="ux-carousel">
          <MillCarousel slides={millSlides} t={t.carousel} />
        </div>
      </Band>

      <SectionIndex path="/quality" n={5} />

      <Closing
        image={heritage}
        title={q.cta.title}
        text={q.cta.text}
        actions={[
          { href: dossier, label: t.common.requestQuote },
          { href: href("/bulk-olive-oil"), label: q.cta.secondary },
        ]}
      />
    </UxPage>
  );
}
