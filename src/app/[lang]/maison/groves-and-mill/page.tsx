import type { Metadata } from "next";
import bottlingLine from "@/assets/images/site/bottling-line.webp";
import groveAerial from "@/assets/images/site/grove-aerial.webp";
import harvestNets from "@/assets/images/mill-2.jpg";
import millDecanter from "@/assets/images/company/mill-decanter.webp";
import millKneaders from "@/assets/images/company/mill-kneaders.webp";
import millKneadingLine from "@/assets/images/company/mill-kneading-line.webp";
import oilPour from "@/assets/images/company/oil-pour.webp";
import oilSeparator from "@/assets/images/company/oil-separator.webp";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import olivesHands from "@/assets/images/company/olives-hands.webp";
import tanksAisle from "@/assets/images/company/tanks-aisle.webp";
import tanksPolished from "@/assets/images/company/tanks-polished.webp";
import tanksSteel from "@/assets/images/company/tanks-steel.webp";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { CountUp } from "@/components/site/CountUp";
import { SubPage } from "@/components/site/SubPage";
import { Heading, Tag } from "@/components/site/ui";
import { figures } from "@/content/catalog";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/maison/groves-and-mill";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Where the oil is made: the three places, then the way from the harvest to the bottle. */
export default async function GrovesAndMillPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.maisonGroves;
  const company = copy.company;
  const n = (v: number) => v.toLocaleString(locale === "ar" ? "en-US" : locale);
  const process = t.quality.process;
  const varieties = t.maison.heritage.varieties.split("·").map((v) => v.trim());

  const places = [
    {
      title: c.grovesTitle,
      text: company.groves.items.groves.text,
      value: n(figures.hectares),
      label: company.figures.items.hectares.label,
      photos: [groveAerial, olivesHandCrate, harvestNets],
      varieties,
    },
    {
      title: c.millTitle,
      text: company.groves.items.mill.text,
      value: n(figures.extractionTonnesPerDay),
      label: company.figures.items.extraction.label,
      photos: [millKneaders, millKneadingLine, millDecanter],
    },
    {
      title: c.storageTitle,
      text: company.groves.items.storage.text,
      value: n(figures.storageTonnes),
      label: company.figures.items.storage.label,
      photos: [tanksAisle, tanksPolished, tanksSteel],
    },
  ];

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.home.cta.title, text: t.home.cta.text, primary: { href: contactHref(href, {}), label: t.common.requestQuote } }}
    >
      <section id="site" className="co-section co-first">
        {places.map((place, i) => (
          <article key={place.title} className="co-step">
            <CompanyPhoto src={place.photos[0]!} sizes="(max-width: 900px) 100vw, 56vw" className="co-step-main" />
            <div className="co-step-copy">
              <h2 className="co-step-title">{place.title}</h2>
              <p className="co-text">{place.text}</p>
              <dl className="co-fact">
                <dt>{place.label}</dt>
                <dd>
                  <CountUp value={place.value} index={i} />
                </dd>
              </dl>
              {place.varieties && (
                <p className="co-names">
                  <strong>{c.varietiesTitle}</strong> {place.varieties.join(" · ")}
                </p>
              )}
              <div className="co-step-small">
                {place.photos.slice(1).map((photo) => (
                  <CompanyPhoto key={photo.src} src={photo} sizes="(max-width: 900px) 50vw, 20vw" />
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>

      <section id="process" className="co-section co-tinted" aria-labelledby="process-title">
        <div className="co-panel">
          <div className="co-panel-top">
            <div className="co-panel-copy">
              <Tag>{process.eyebrow}</Tag>
              <Heading id="process-title">{process.title}</Heading>
              <p className="co-lead">{process.lead}</p>
            </div>
            <CompanyPhoto src={oilPour} sizes="(max-width: 900px) 100vw, 50vw" />
          </div>
          {/* Harvest to bottling; the quality controls that follow have their own pages. */}
          <ol className="co-eras co-process">
            {process.steps.slice(0, 6).map((step, i) => (
              <li key={step.title}>
                <p className="co-era">{String(i + 1).padStart(2, "0")}</p>
                <h3>{step.title}</h3>
                <p className="co-text">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
        {/* The harvest, the oil at the mill, the bottles. */}
        <div className="co-strip">
          <CompanyPhoto src={olivesHands} sizes="(max-width: 900px) 100vw, 50vw" />
          <CompanyPhoto src={oilSeparator} sizes="(max-width: 900px) 50vw, 25vw" />
          <CompanyPhoto src={bottlingLine} sizes="(max-width: 900px) 50vw, 25vw" />
        </div>
      </section>
    </SubPage>
  );
}
