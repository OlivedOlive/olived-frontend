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
import certEuOrganic from "@/assets/images/cert-eu-organic.jpg";
import certUsdaOrganic from "@/assets/images/cert-usda-organic.jpg";
import iocLogo from "@/assets/images/certs/ioc-logo.png";
import onhLogo from "@/assets/images/certs/onh-logo.png";
import sgsLogo from "@/assets/images/certs/sgs-logo.svg";
import ttsLogo from "@/assets/images/certs/tts-logo.png";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { orzetaBottles } from "@/components/OrzetaBottles";
import { Faq, Steps } from "@/components/site/blocks";
import { ChapterIndex } from "@/components/site/ChapterIndex";
import { DownloadCenter, HarvestBox } from "@/components/site/commercial";
import { Band, Button, Closing, Figures, Hero, Marquee, PhotoBand, Tiles, UxPage } from "@/components/site/ui";
import { grades } from "@/content/catalog";
import { commercial } from "@/content/commercial";
import { fill, getSiteCopy } from "@/content/copy";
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
/** Logos of the bodies that certify or test the oil; names are proper names, the same in every language. */
const LOGOS = [
  { src: iocLogo, alt: "International Olive Council" },
  { src: onhLogo, alt: "Office National de l'Huile (ONH)" },
  { src: sgsLogo, alt: "SGS" },
  { src: ttsLogo, alt: "TTS — Tunisian Testing Service" },
  { src: certEuOrganic, alt: "EU Organic" },
  { src: certUsdaOrganic, alt: "USDA Organic" },
];
/** Documents sent on request, after the files to download (names and lines: content/copy qualityDocuments). */
const DOCS = ["coa", "organicCert", "originCert"] as const;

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
  const copy = await getSiteCopy(locale);
  const ch = copy.homeChapters;
  const contact = (params: Record<string, string>) => `${href("/contact")}?${new URLSearchParams(params)}`;
  const chapters = [
    { id: "origin", n: 1, title: ch.origin.label },
    { id: "legacy", n: 2, title: ch.legacy.label },
    { id: "strength", n: 3, title: ch.strength.label },
    { id: "craft", n: 4, title: ch.craft.label },
    { id: "promise", n: 5, title: ch.promise.label },
    { id: "sourcing", n: 6, title: ch.possibilities.label },
    { id: "signature", n: 7, title: ch.signature.label },
    { id: "difference", n: 8, title: ch.difference.label },
    { id: "dialogue", n: 9, title: ch.dialogue.label },
    { id: "export-enquiry", n: 10, title: ch.nextChapter.label },
  ];
  const href = (path: string) => localizeHref(locale, path);
  // The house motto ("Old Lands, Infinite Value, Every Drop."), already translated in every language.
  const motto = l.hero.title[1]!;
  const heroTitle = motto.charAt(0).toLocaleUpperCase(locale) + motto.slice(1);
  const [single, scale, verified] = l.edge.cards;

  return (
    <UxPage>
      <ChapterIndex label={copy.ui.chapters} items={chapters} />
      <Hero
        image={groveAerial}
        tag={t.home.hero.eyebrow}
        title={heroTitle}
        // Initials only where words are separated by spaces in a Latin or Cyrillic script.
        initials={/^[\p{Script=Latin}\p{Script=Cyrillic}]/u.test(heroTitle)}
        lead={t.home.hero.subtitle}
        actions={[
          { href: "#export-enquiry", label: l.hero.card.button },
          { href: contact({ topic: copy.ui.requestSample }), label: copy.ui.requestSample },
          { href: href("/maison"), label: l.hero.link },
        ]}
        size="main"
      />
      <HarvestBox
        c={copy.commercial}
        locale={locale}
        availabilityHref={contact({ interest: "bulk", topic: `${copy.commercial.checkAvailability} · ${commercial.harvest.season}` })}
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
        id="legacy"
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
            <div className="ux-logos" aria-label={t.quality.certsLabel}>
              {LOGOS.map((logo) => (
                <span key={logo.alt}>
                  <Image src={logo.src} alt={logo.alt} />
                </span>
              ))}
            </div>
            <div className="ux-actions">
              <Button href={href("/quality")} label={t.common.nav.quality} />
              <Button href={href("/quality/documents")} label={copy.routes.qualityDocuments.name} variant="ghost" />
            </div>
          </div>
        </div>
        <div className="ux-subhead">
          <h3>{copy.commercial.downloads}</h3>
          <p>{copy.commercial.downloadsLead}</p>
        </div>
        <DownloadCenter
          catalogue={{
            title: copy.commercial.catalogue,
            text: copy.commercial.catalogueText,
            href: commercial.catalogue.href,
            meta: `PDF · ${commercial.catalogue.size}`,
          }}
          sheets={grades.map((g) => ({
            title: fill(copy.commercial.specSheet, { grade: t.bulk[g.key].title }),
            text: copy.commercial.specSheetText,
            href: commercial.specSheetHref(locale, g.slug),
            meta: "PDF · A4",
          }))}
          requests={DOCS.map((key) => ({
            title: copy.qualityDocuments.items[key].name,
            text: copy.qualityDocuments.items[key].text,
            href: contact({ topic: `${copy.ui.requestDocument}: ${copy.qualityDocuments.items[key].name}` }),
          }))}
          labels={{ download: copy.commercial.download, request: copy.commercial.request, onRequest: copy.commercial.onRequestTitle }}
        />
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
        <div className="ux-guide">
          <div className="ux-guide-head">
            <h3>{t.bulk.analysis.guideTitle}</h3>
            <Figures items={t.bulk.analysis.stats} />
          </div>
          <ol className="ux-guide-list">
            {t.bulk.analysis.guide.map((g) => (
              <li key={g.volume}>
                <span className="ux-guide-vol">{g.volume}</span>
                <span className="ux-guide-fmt">{g.format}</span>
                <span className="ux-guide-why">{g.why}</span>
                <a href={contact({ interest: "bulk", topic: `${g.format} · ${g.volume}` })} className="ux-guide-go">
                  {copy.ui.requestQuote} <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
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
        <div className="ux-subhead">
          <h3>{t.bulk.process.title}</h3>
        </div>
        <Steps items={t.bulk.process.steps} />
        <Faq items={t.bulk.faq.items} />
      </Band>

      {/* 10 The next chapter: the quote form */}
      <Closing id="export-enquiry" n={10} tag={ch.nextChapter.label} title={ch.nextChapter.title} text={l.start.text}>
        <EnquiryForm source="home" t={t.form} />
      </Closing>
    </UxPage>
  );
}
