import type { Metadata } from "next";
import Image from "next/image";
import studioFront from "@/assets/images/private-label/studio-front.jpg";
import containerShip from "@/assets/images/site/container-ship.webp";
import groveAerial from "@/assets/images/site/grove-aerial.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import orzetaTrio from "@/assets/images/site/orzeta-trio.webp";
import privateLabelLogo from "@/assets/images/site/private-label-logo.webp";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { Faq, Steps } from "@/components/site/blocks";
import { ExportFacts } from "@/components/site/ExportFacts";
import { ProofTable } from "@/components/site/ProofTable";
import { StartPaths } from "@/components/site/StartPaths";
import { Statements } from "@/components/site/Statements";
import { Band, Button, Hero, Tiles, UxPage } from "@/components/site/ui";
import { commercial } from "@/content/commercial";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { contactHref, getPageContext } from "@/lib/page-context";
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
export default async function HomePage() {
  const { locale, t, copy, href } = await getPageContext();
  const b = copy.business;
  const l = t.home.landing;
  const s = b.solutions;
  const stats = t.home.stats.labels;
  // The house motto, already translated in every language.
  const motto = l.hero.title[1]!;
  const questions = copy.homeExtra.faq;

  return (
    <UxPage>
      <Hero
        image={groveAerial}
        tag={b.hero.tag}
        // One phrase of the motto per line.
        title={(motto.charAt(0).toLocaleUpperCase(locale) + motto.slice(1)).replace(/([.,،、，])\s*(?=\S)/g, "$1\n")}
        lead={b.hero.lead}
        statement={<Statements items={b.hero.statements} labels={{ pause: b.hero.statementsPause, play: b.hero.statementsPlay, previous: b.hero.statementsPrevious, next: b.hero.statementsNext }} />}
        actions={[
          { href: "#quote", label: copy.ui.requestQuote },
          { href: "#solutions", label: copy.homeExtra.hero.solutions },
          { href: contactHref(href, { interest: "sample" }), label: copy.ui.requestSample },
        ]}
        // The labels carry the units ("MT/Day — Extraction Capacity").
        stats={[
          { value: "1,500", label: stats[0]! },
          { value: "180", label: stats[3]! },
          { value: "3,000", label: stats[1]! },
          { value: "900", label: stats[2]! },
        ]}
        size="main"
      />

      <Band
        id="solutions"
        tag={copy.routes.solutions.name}
        title={s.title}
        side={<Button href={href("/solutions")} label={b.compare.title} variant="ghost" />}
      >
        <Tiles
          columns={3}
          items={[
            { d: s.bulk, path: "/bulk-olive-oil", image: containerShip },
            { d: s.orzeta, path: "/packaged-products", image: orzetaTrio },
            { d: s.label, path: "/private-label", image: privateLabelLogo },
          ].map(({ d, path, image }, i) => ({
            href: href(path),
            title: l.offer.cards[i]!.title,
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
          <a href={commercial.catalogue.href} download className="ux-button ux-button-text">
            <span>
              {copy.commercial.catalogue} · PDF {commercial.catalogue.size}
            </span>
            <i aria-hidden="true">↓</i>
          </a>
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
        <div className="ux-feature ux-feature-top">
          <div className="ux-feature-media">
            <Image src={studioFront} alt={t.privateLabel.studio.shots[1]!.alt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <StartPaths />
        </div>
      </Band>

      <Band id="questions" tone="card" tag={t.bulk.faq.eyebrow} title={t.bulk.process.title}>
        <Steps items={t.bulk.process.steps} />
        <Faq items={[t.bulk.faq.items[0]!, questions.q2, questions.q5, questions.q6]} />
      </Band>

      <QuoteSection source="home" id="quote" tag={b.quote.label} />
    </UxPage>
  );
}
