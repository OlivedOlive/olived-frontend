import type { Metadata } from "next";
import Image from "next/image";
import orzetaPet from "@/assets/images/site/orzeta-pet-5l.webp";
import orzetaTins from "@/assets/images/site/orzeta-tin-750ml.webp";
import orzetaTrio from "@/assets/images/site/orzeta-trio.webp";
import { orzetaBottles, OrzetaBottles } from "@/components/OrzetaBottles";
import { Band, Button, Hero, Tiles, UxPage } from "@/components/site/ui";
import { OrzetaViewer3D } from "@/components/widgets/OrzetaViewer3D";
import { signatures } from "@/content/catalog";
import { alternates } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { contactHref, getPageContext } from "@/lib/page-context";
import { orzetaProductPages, orzetaSite } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.packaged.title },
    description: t.meta.packaged.description,
    alternates: alternates(locale, "/packaged-products"),
  };
}

/**
 * Packaged: OLIVED's own brand, ORZETA. The three Signatures, the 3D bottles,
 * the brand, the formats (tins and PET have their own pages), the brand's own website, then the request form. Buying the range (wholesale) and representing it in a
 * territory (distribution partnership) are two different requests.
 */
export default async function PackagedProductsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const p = t.packaged;
  /** Where each format of p.formats.cards leads: glass to the 3D bottles above, PET and tin to their own pages. */
  const formats = [
    { href: "#bottles-3d", image: orzetaTrio, cta: p.packs.seeGlass },
    { href: href("/packaged-products/pet"), image: orzetaPet, cta: p.packs.seePet },
    { href: href("/packaged-products/tins"), image: orzetaTins, cta: p.packs.seeTins },
  ];
  // The request form is at the foot of this page, for the ORZETA range only.
  const quote = "#quote";
  const alts = { sun: p.collection.sun.imageAlt, grove: p.collection.grove.imageAlt, organic: p.collection.organic.imageAlt };

  return (
    <UxPage>
      <Hero
        size="main"
        tag={p.hero.kicker}
        title={`${p.hero.titleSoft}\n${p.hero.titleStrong}`}
        lead={copy.business.orzeta.lead}
        actions={[
          { href: quote, label: p.cta.primary },
          { href: href("/packaged-products/distributors"), label: p.cta.secondary },
          { href: contactHref(href, { interest: "sample" }), label: p.cta.samples },
        ]}
        stats={p.hero.meta.map((m) => ({ value: m.value, label: m.label }))}
        visual={
          <div className="ux-trio">
            <OrzetaBottles eager alts={alts} />
          </div>
        }
      />

      {/* 01 — the three Signatures */}
      <Band id="retail" n={1} tag={p.collection.eyebrow} title={p.collection.title} lead={p.collection.lead}>
        <Tiles
          columns={3}
          items={signatures.map((s) => {
            const c = p.collection[s.key];
            return {
              // Each bottle opens its page on the ORZETA website.
              href: orzetaProductPages[`/packaged-products/${s.slug}`] ?? href(`/packaged-products/${s.slug}`),
              external: true,
              kicker: c.kicker,
              title: c.title,
              text: c.text,
              stage: `ld-stage-${s.key}`,
              visual: <Image src={orzetaBottles[s.key]} alt={c.imageAlt} sizes="140px" className="ux-tile-bottle" />,
            };
          })}
        />
      </Band>

      {/* 02 — the bottles in 3D (widget unchanged) */}
      <Band id="bottles-3d" n={2} tone="card" tag={p.viewer3d.eyebrow} title={p.viewer3d.title} lead={p.viewer3d.lead}>
        <div className="o3d-section" data-rv>
          <OrzetaViewer3D
            labels={p.viewer3d.labels}
            items={signatures.map((s) => ({
              key: s.key,
              signature: s.key,
              title: p.collection[s.key].title,
              kicker: p.collection[s.key].kicker,
              text: p.collection[s.key].text,
              alt: p.website.alts[s.key],
              poster: orzetaBottles[s.key],
            }))}
          />
        </div>
      </Band>

      {/* 03 — the name and the label system */}
      <Band id="premium" n={3} tone="dark" tag={p.editorial.eyebrow} title={p.editorial.title} lead={p.editorial.text}>
        <Tiles columns={4} numbered items={p.editorial.notes.map((note) => ({ title: note.title, text: note.text }))} />
      </Band>

      {/* 04 — formats: each opens its own bottles or tins */}
      <Band
        id="foodservice"
        n={4}
        tag={p.formats.eyebrow}
        title={p.formats.title}
        lead={p.formats.lead}
        side={<Button href={href("/packaged-products/distributors")} label={copy.routes.packagedDistributors.name} variant="ghost" />}
      >
        <Tiles columns={3} items={p.formats.cards.map((c, i) => ({ ...formats[i]!, kicker: c.kicker, title: c.title, text: c.text, items: c.items }))} />
      </Band>

      {/* 05 — the brand's own website */}
      <Band id="orzeta-website" n={5} tone="card" tag={p.website.eyebrow} title={p.website.title}>
        <div className="ux-feature" data-rv>
          <div className="ux-feature-media">
            <Image src={orzetaTrio} alt={`${alts.sun}, ${alts.grove}, ${alts.organic}`} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <div>
              <span className="ux-kicker">
                <bdi>orzeta.com</bdi>
              </span>
              <p style={{ marginTop: 0 }}>{p.website.text}</p>
            </div>
            <ul className="ux-ticks">
              {p.website.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="ux-actions">
              <Button href={orzetaSite.href} label={`${p.website.button} ↗`} external />
            </div>
          </div>
        </div>
      </Band>

      <QuoteSection
        source="contact"
        only="packaged"
        id="quote"
        n={6}
        tag={p.cta.primary}
        title={p.cta.title}
        text={p.cta.text}
        aside={
          <>
            <Button href={href("/packaged-products/distributors")} label={p.cta.secondary} variant="ghost-light" />
            <Image src={orzetaTrio} alt={t.home.landing.offer.photoAlts[1]!} sizes="(max-width: 900px) 1px, 45vw" placeholder="blur" className="order-photo" />
          </>
        }
      />
    </UxPage>
  );
}
