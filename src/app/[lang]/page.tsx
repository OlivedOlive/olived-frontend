import { filmSources } from "@/content/films";
import type { Metadata } from "next";
import { Noto_Naskh_Arabic, Playfair_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import studioFront from "@/assets/images/private-label/studio-front.webp";
import containerShip from "@/assets/images/site/container-ship.webp";
import homeFilm from "@/assets/images/home-film.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import orzetaTrio from "@/assets/images/site/orzeta-trio.webp";
import privateLabelLogo from "@/assets/images/site/private-label-logo.webp";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { Faq, Steps } from "@/components/site/blocks";
import { ExportFacts } from "@/components/site/ExportFacts";
import { ProofTable } from "@/components/site/ProofTable";
import { StartPaths } from "@/components/site/StartPaths";
import { HeroVideo } from "@/components/site/HeroVideo";
import { Band, Button, Figures, Tiles, UxPage } from "@/components/site/ui";
import { fill } from "@/content/copy";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { rich } from "@/i18n/rich";
import { contactHref, getPageContext } from "@/lib/page-context";
import { linkName } from "@/lib/route-names";
import { openGraphDefaults } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    alternates: alternates(locale, "/"),
    openGraph: {
      ...openGraphDefaults(t.meta.ogImageAlt),
      title: t.meta.home.ogTitle,
      description: t.meta.home.ogDescription,
      url: localizeHref(locale, "/"),
    },
  };
}

/**
 * The home page, in the order a professional buyer reads it:
 *  1 What OLIVED sells, and the production figures (said once, here)
 *  2 Business solutions: bulk, ORZETA, private label
 *  3 Capacity, quality and certifications, with the documents
 *  4 From grove to shipment: heritage and process
 *  5 Global export: regions, formats, terms, documents
 *  6 Start a project: quote first, own artwork, or OLIVED Studio
 *  7 The questions asked before buying, and the quote form (#quote)
 */
const FILM = filmSources("harvest");

// The opening title only: an elegant serif, with its own Arabic face. Latin, Turkish and Russian letters come from Playfair.
const titleSerif = Playfair_Display({ subsets: ["latin"], weight: "variable", variable: "--font-title", display: "swap", adjustFontFallback: false });
const titleArabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: "variable", variable: "--font-title-arabic", display: "swap", preload: false, adjustFontFallback: false });

export default async function HomePage() {
  const { t, copy, href, names } = await getPageContext();
  const b = copy.business;
  const l = t.home.landing;
  const s = b.solutions;
  const stats = t.home.stats.labels;
  const questions = copy.homeExtra.faq;
  const [opening, promise] = copy.homeExtra.hero.title.split("\n");

  return (
    <UxPage>
      {/* The opening: the film in a frame between the white menu and the white line of the three solutions. */}
      <header className={`ux-hero ux-hero-home ux-hero-full ux-hero-framed ${titleSerif.variable} ${titleArabic.variable}`}>
        <div className="co-hero co-hero-film">
          {/* The film's first frame shows at once and stays for visitors who get no film. */}
          <Image src={homeFilm} alt="" fill preload fetchPriority="high" sizes="100vw" placeholder="blur" />
          <HeroVideo sources={FILM} labels={{ pause: copy.ui.pauseFilm, play: copy.ui.playFilm }} />
          <div className="co-hero-words">
            <div>
              {/* The company's commitment, one sentence: its first words large, the country in gold, the rest in a light type. */}
              <h1 className="co-vision co-vision-strong">
                {rich(opening!)} <span className="co-vision-rest">{promise}</span>
              </h1>
            </div>
            <div className="co-hero-foot">
              <p className="co-commitment">{b.hero.lead}</p>
              <div className="ux-actions">
                <Button href="#quote" label={t.common.requestQuote} />
                <Button href={contactHref(href, { interest: "sample" })} label={t.common.categories.sample} variant="ghost" />
              </div>
            </div>
          </div>
        </div>
        <ul className="co-offers co-offers-numbered">
          {["/bulk-olive-oil", "/packaged-products", "/private-label"].map((path, i) => (
            <li key={path}>
              <Link href={href(path)}>
                <span>
                  <small aria-hidden="true">{String(i + 1).padStart(2, "0")}</small>
                  {linkName(path, names).name}
                </span>
                <i aria-hidden="true">→</i>
              </Link>
            </li>
          ))}
        </ul>
        {/* The labels carry the units ("MT/Day — Extraction Capacity"). */}
        <div className="ux-wrap">
          <Figures
            items={[
              { value: "1,500", label: stats[0]! },
              { value: "180", label: stats[3]! },
              { value: "3,000", label: stats[1]! },
              { value: "900", label: stats[2]! },
            ]}
          />
        </div>
      </header>

      <Band
        id="solutions"
        tag={copy.routes.solutions.name}
        title={s.title}
        side={<Button href={href("/solutions")} label={b.compare.title} variant="ghost" />}
      >
        <Tiles
          columns={3}
          items={[
            { d: s.bulk, title: t.common.nav.bulk, path: "/bulk-olive-oil", image: containerShip },
            { d: s.orzeta, title: t.common.nav.packaged, path: "/packaged-products", image: orzetaTrio },
            { d: s.label, title: t.common.nav.privateLabel, path: "/private-label", image: privateLabelLogo },
          ].map(({ d, title, path, image }, i) => ({
            href: href(path),
            title,
            text: d.who,
            items: d.points,
            cta: d.cta,
            image,
            imageAlt: l.offer.photoAlts[i],
          }))}
        />
      </Band>

      <Band id="quality" tone="card" tag={b.quality.label} title={b.quality.title} lead={b.quality.capacityNote}>
        <ProofTable />
        <div className="ux-actions">
          <Button href={href("/quality/certifications")} label={copy.routes.qualityCertifications.name} />
          <Button href={href("/quality/documents")} label={copy.routes.qualityDocuments.name} variant="ghost" />
        </div>
      </Band>

      <Band
        id="grove"
        tag={b.grove.label}
        title={b.grove.title}
        lead={b.grove.lead}
      >
        <div className="ux-feature">
          <div className="ux-feature-media">
            <Image src={millDecanters} alt={copy.trustCentre.c2} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <Steps items={l.process.steps.map((step) => ({ title: step.name, text: step.text }))} />
          </div>
        </div>
        <div className="ux-actions">
          <Button href={href("/maison/history")} label={copy.routes.maisonHistory.name} variant="ghost" />
          <Button href={href("/maison/groves-and-mill")} label={copy.routes.maisonGroves.name} variant="ghost" />
        </div>
      </Band>

      <Band
        id="export"
        tone="dark"
        tag={copy.routes.globalExport.name}
        title={b.pages.exportTitle}
        side={<Button href={href("/global-export")} label={copy.routes.globalExport.name} variant="ghost-light" />}
      >
        <ExportFacts />
      </Band>

      <Band id="start" tag={b.start.label} title={b.start.title}>
        <StartPaths shot={{ src: studioFront, alt: t.privateLabel.studio.shots[1]!.alt }} />
      </Band>

      <Band id="questions" tone="card" tag={t.bulk.faq.eyebrow} title={t.bulk.process.title}>
        {/* The four steps on one line, then the questions beside a short way to ask another one. */}
        <div className="home-process">
          <Steps items={t.bulk.process.steps} />
        </div>
        <div className="home-faq">
          <div className="home-faq-side">
            <h3>{t.bulk.faq.title}</h3>
            <Button href={href("/contact")} label={t.common.nav.contact} variant="ghost" />
          </div>
          <Faq items={[t.bulk.faq.items[0]!, questions.q2, questions.q5, { ...questions.q6, a: fill(questions.q6.a, { response: t.common.response }) }]} />
        </div>
      </Band>

      <QuoteSection source="home" id="quote" tag={b.quote.label} />
    </UxPage>
  );
}
