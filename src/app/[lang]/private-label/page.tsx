import type { Metadata } from "next";
import shotFront from "@/assets/images/private-label/studio-front.webp";
import shotProduct from "@/assets/images/private-label/studio-product.webp";
import shotProjects from "@/assets/images/private-label/studio-projects.webp";
import shotSides from "@/assets/images/private-label/studio-sides.webp";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import { PrivateLabelMark } from "@/components/landing/PrivateLabelMark";
import { StudioShowcase } from "@/components/landing/StudioShowcase";
import { StartPaths } from "@/components/site/StartPaths";
import { SectionIndex } from "@/components/site/SectionIndex";
import { Band, Button, Hero, PhotoBand, Tiles, UxPage } from "@/components/site/ui";
import { markets, type Market } from "@/content/catalog";
import { alternates } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { contactHref, getPageContext } from "@/lib/page-context";
import { countryName } from "@/lib/route-names";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.privateLabel.title },
    description: t.meta.privateLabel.description,
    alternates: alternates(locale, "/private-label"),
  };
}

/** Screenshots of OLIVED Studio, in the order of the dictionary's captions. */
const SHOTS = [shotProduct, shotFront, shotSides, shotProjects];

/** OLIVED Studio is its own part of the site (no language prefix), so it is a full page load. */
const STUDIO_URL = "/studio";
const REGIONS: Market["region"][] = ["europe", "americas", "gulf", "asia", "oceania"];

/**
 * Private Label: the service of bottling OLIVED oil under the buyer's brand. Why, the online
 * label studio, the steps, the bottles, the countries with a label template, then the section's
 * detail pages and the call to action.
 */
export default async function PrivateLabelPage() {
  const ctx = await getPageContext();
  const { locale, t, copy, href } = ctx;
  const p = t.privateLabel;
  // The request form is at the foot of this page, for private label only.
  const quote = "#quote";
  const collator = new Intl.Collator(locale);

  return (
    <UxPage>
      <Hero
        size="main"
        tag={p.hero.eyebrow}
        title={`${p.hero.title}\n${p.hero.titleStrong}`}
        lead={p.hero.lead}
        actions={[
          { href: quote, label: p.hero.quote },
          { href: "#start", label: copy.business.start.label },
          { href: contactHref(href, { interest: "sample" }), label: t.common.categories.sample },
        ]}
        visual={
          <div className="ux-mark">
            <PrivateLabelMark locale={locale} id="plb-hero-mark" title={p.hero.imageAlt} />
          </div>
        }
      />

      {/* 01 — why */}
      <Band id="why" n={1} tag={p.why.eyebrow} title={p.why.title}>
        <Tiles columns={4} numbered items={p.why.items.map((item) => ({ title: item.title, text: item.text }))} />
      </Band>

      {/* 02 — three ways to start, and the whole path */}
      <Band id="start" n={2} tone="card" tag={copy.business.start.label} title={copy.business.start.title}>
        <StartPaths />
        <div className="ux-subhead">
          <h3>{copy.business.start.flowTitle}</h3>
        </div>
        <ol className="pl-flow">
          {copy.business.start.flow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Band>

      {/* 03 — OLIVED Studio */}
      <Band
        id="studio"
        n={3}
        tone="dark"
        tag={p.studio.eyebrow}
        title={p.studio.title}
        lead={p.studio.text}
        side={
          <>
            <ul className="ux-ticks">
              {p.studio.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="ux-actions">
              <Button href={STUDIO_URL} label={p.studio.button} variant="light" />
              <Button href={href("/private-label/label-design")} label={copy.routes.privateLabelStudio.name} variant="ghost-light" />
            </div>
            <p className="s-note">{p.studio.account}</p>
            <p className="s-note">{copy.business.start.note}</p>
          </>
        }
      >
        <div>
          <StudioShowcase shots={p.studio.shots} images={SHOTS} />
        </div>
      </Band>

      {/* 04 — bottles */}
      <Band
        id="formats"
        n={4}
        tone="card"
        tag={p.formats.eyebrow}
        title={p.formats.title}
        side={<Button href={href("/private-label/packaging")} label={copy.routes.privateLabelPackaging.name} variant="ghost" />}
      >
        <Tiles columns={3} items={p.formats.cards.map((card) => ({ kicker: card.kicker, title: card.title, text: card.text, items: card.items }))} />
      </Band>

      {/* 05 — countries with a label template, by region */}
      <PhotoBand
        image={oliveBranchSea}
        n={5}
        tag={copy.privateLabelMarkets.eyebrow}
        title={copy.privateLabelMarkets.title}
        text={copy.privateLabelMarkets.lead}
        actions={[{ href: href("/private-label/markets"), label: copy.routes.privateLabelMarkets.name }]}
        cards={REGIONS.map((region) => {
          const names = markets
            .filter((m) => m.region === region)
            .map((m) => countryName(m.code, locale))
            .sort(collator.compare);
          return { kicker: String(names.length), title: copy.privateLabelMarkets.regions[region], text: names.join(" · ") };
        })}
      />

      <SectionIndex path="/private-label" n={6} />

      <QuoteSection
        source="contact"
        only="privateLabel"
        id="quote"
        n={7}
        tag={p.cta.quote}
        title={p.cta.title}
        text={p.cta.text}
        aside={<Button href={STUDIO_URL} label={p.cta.studio} variant="ghost-light" />}
      />
    </UxPage>
  );
}
