import ancientOliveTrunk from "@/assets/images/site/ancient-olive-trunk.webp";
import containerShip from "@/assets/images/site/container-ship.webp";
import fillingLine from "@/assets/images/site/filling-line.webp";
import groveAerial from "@/assets/images/site/grove-aerial.webp";
import labTasting from "@/assets/images/site/lab-tasting.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import sfaxOrchardsArchive from "@/assets/images/site/sfax-orchards-archive.webp";
import type { Metadata } from "next";
import Image from "next/image";
import heritage from "@/assets/images/heritage.jpg";
import millennialTrees from "@/assets/images/millennial-trees.jpg";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import oliveTreeSunset from "@/assets/images/story/olive-tree-sunset.webp";
import orzetaGroveCrates from "@/assets/images/story/orzeta-grove-crates.webp";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { orzetaBottles } from "@/components/OrzetaBottles";
import { Faq, Steps } from "@/components/site/blocks";
import { Band, Button, Closing, Figures, Hero, Marquee, PhotoBand, Tiles, UxPage } from "@/components/site/ui";
import { getSiteCopy } from "@/content/copy";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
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

// Links and photos stay here; their labels come from the dictionary in the same order.
const offerLinks = ["/bulk-olive-oil", "/packaged-products", "/private-label"];
const offerImages = [containerShip, orzetaGroveCrates, fillingLine];
const rangeImages = [orzetaBottles.sun, orzetaBottles.grove, orzetaBottles.organic];
const rangeLinks = ["/packaged-products/sun", "/packaged-products/grove", "/packaged-products/organic"];

/** One photo per chapter of olive oil in Tunisia: Carthage, Rome, the Sfax plantations, today's harvest. */
const TUNISIA_PHOTOS = [oliveBranchSea, oliveTreeSunset, sfaxOrchardsArchive, millennialTrees];

/** Certifications, accreditations and laboratories: proper names, the same in every language. */
const TRUST = ["International Olive Council", "ONH Tunisia", "FDA Registered", "EU Organic", "USDA Organic", "ISO 22000", "Halal", "SGS", "Oléa Conseil", "TTS"];

const formatNumber = (n: number) => n.toLocaleString("en-US");
/** Units written straight after the number ("40+", "30%"); words get a space ("1,500 ha"). */
const figure = (s: { value: number; unit: string; text: string }) => ({
  value: `${formatNumber(s.value)}${s.unit === "+" || s.unit === "%" ? s.unit : ` ${s.unit}`}`,
  label: s.text,
});

/**
 * The home page, told in ten chapters after the opening:
 *  01 The origin (Tunisia, the land)        06 The possibilities (bulk, ORZETA, private label)
 *  02 The legacy (the family, 1916 → today) 07 The signature (the ORZETA range)
 *  03 The strength (scale, Sfax → world)    08 The difference (why OLIVED)
 *  04 The craft (harvest → shipment)        09 The dialogue (questions and answers)
 *  05 The promise (quality, certifications) 10 The next chapter (the quote form, #export-enquiry,
 *                                              which the header's quote button opens)
 * Chapter labels and lines: content/copy (homeChapters); everything else: the dictionary.
 */
export default async function HomePage() {
  const { locale, t } = await getDictionary();
  const l = t.home.landing;
  const ch = (await getSiteCopy(locale)).homeChapters;
  const href = (path: string) => localizeHref(locale, path);
  // The house motto ("Old Lands, Infinite Value, Every Drop."), already translated in every language.
  const motto = l.hero.title[1]!;
  const heroTitle = motto.charAt(0).toLocaleUpperCase(locale) + motto.slice(1);
  const [single, scale, verified] = l.edge.cards;

  return (
    <UxPage>
      <Hero
        image={groveAerial}
        tag={t.home.hero.eyebrow}
        title={heroTitle}
        // Initials only where words are separated by spaces in a Latin or Cyrillic script.
        initials={/^[\p{Script=Latin}\p{Script=Cyrillic}]/u.test(heroTitle)}
        lead={t.home.hero.subtitle}
        actions={[
          { href: "#export-enquiry", label: l.hero.card.button },
          { href: href("/maison"), label: l.hero.link },
        ]}
        size="main"
      />

      {/* 01 The origin: Tunisia, the land of olive oil */}
      <Band id="origin" n={1} tag={ch.origin.label} title={ch.origin.title} lead={l.tunisia.text}>
        <div className="ux-feature">
          <div className="ux-feature-media">
            <Image src={heritage} alt={l.tunisia.groveAlt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <h3>{l.tunisia.title.join(" ")}</h3>
            <Figures items={l.tunisia.stats.map(figure)} />
            <p>{l.tunisia.caption}</p>
          </div>
        </div>
        <Tiles
          columns={4}
          items={l.tunisia.chapters.map((c, i) => ({ title: c.title, text: c.text, kicker: c.year, image: TUNISIA_PHOTOS[i], imageAlt: c.alt }))}
        />
      </Band>

      {/* 02 The legacy: the family, from 1916 to today */}
      <PhotoBand
        image={ancientOliveTrunk}
        n={2}
        tag={ch.legacy.label}
        title={ch.legacy.title}
        text={l.house.text}
        cards={l.house.chapters.map((c) => ({ title: c.title, text: c.text, kicker: c.year }))}
        actions={[{ href: href("/maison/history"), label: l.hero.link }]}
      />

      {/* 03 The strength: rooted in Sfax, exporting to the world */}
      <Band id="strength" n={3} tag={ch.strength.label} title={ch.strength.title} lead={l.house.chapters[2]!.text}>
        <Figures items={l.house.stats.map(figure)} />
        <div className="ux-feature ux-feature-reverse">
          <div className="ux-feature-media">
            <Image src={millDecanters} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            {[single, scale].map((c) => (
              <div key={c!.title}>
                <h3>{c!.title}</h3>
                <p>{c!.text}</p>
              </div>
            ))}
            <div className="ux-actions">
              <Button href={href("/maison/groves-and-mill")} label={t.common.nav.maison} variant="ghost" />
            </div>
          </div>
        </div>
      </Band>

      {/* 04 The craft: from the grove to the shipment */}
      <Band id="craft" n={4} tone="card" tag={ch.craft.label} title={ch.craft.title}>
        <Steps items={l.process.steps.map((s) => ({ title: s.name, text: `${s.title} ${s.text}` }))} />
      </Band>

      {/* 05 The promise: verified quality */}
      <Band id="promise" n={5} tag={ch.promise.label} title={ch.promise.title}>
        <div className="ux-feature">
          <div className="ux-feature-media">
            <Image src={labTasting} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <div>
              <h3>{verified!.title}</h3>
              <p>{verified!.text}</p>
            </div>
            <ul className="s-chips" aria-label={t.quality.certsLabel}>
              {TRUST.slice(0, 7).map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
            <div className="ux-actions">
              <Button href={href("/quality")} label={t.common.nav.quality} />
            </div>
          </div>
        </div>
      </Band>
      <Marquee label={t.quality.certsLabel} items={TRUST} />

      {/* 06 The possibilities: three ways to work with us */}
      <Band
        id="sourcing"
        n={6}
        tag={ch.possibilities.label}
        title={ch.possibilities.title}
        side={<Button href="#export-enquiry" label={l.offer.button} variant="ghost" />}
      >
        <Tiles
          columns={3}
          items={l.offer.cards.map((card, i) => ({
            href: href(offerLinks[i]!),
            title: card.title,
            text: card.text,
            image: offerImages[i],
            imageAlt: l.offer.photoAlts[i],
          }))}
        />
      </Band>

      {/* 07 The signature: the ORZETA range */}
      <Band
        id="signature"
        n={7}
        tone="card"
        tag={ch.signature.label}
        title={ch.signature.title}
        side={<Button href={href("/packaged-products")} label={l.range.button} variant="ghost" />}
      >
        <ul className="ux-range">
          {l.range.rows.map((row, i) => (
            <li key={row.name}>
              <div className="ux-range-media">
                <Image src={rangeImages[i]!} alt="" fill sizes="160px" />
              </div>
              <div>
                <span className="ux-kicker">
                  {row.role} · {row.use}
                </span>
                <h3>{row.name}</h3>
                <p>{row.text}</p>
              </div>
              <Button href={href(rangeLinks[i]!)} label={l.range.button} variant="ghost" />
            </li>
          ))}
        </ul>
      </Band>

      {/* 08 The difference: why OLIVED */}
      <Band id="difference" n={8} tone="dark" tag={ch.difference.label} title={ch.difference.title}>
        <Tiles columns={4} numbered items={l.edge.cards.map((card) => ({ title: card.title, text: card.text }))} />
      </Band>

      {/* 09 The dialogue: questions and answers */}
      <Band id="dialogue" n={9} tag={ch.dialogue.label} title={ch.dialogue.title}>
        <Faq items={t.bulk.faq.items} />
      </Band>

      {/* 10 The next chapter: the quote form */}
      <Closing id="export-enquiry" n={10} tag={ch.nextChapter.label} title={ch.nextChapter.title} text={l.start.text}>
        <EnquiryForm source="home" t={t.form} />
      </Closing>
    </UxPage>
  );
}
