import ancientOliveTrunk from "@/assets/images/site/ancient-olive-trunk.webp";
import containerShip from "@/assets/images/site/container-ship.webp";
import fillingLine from "@/assets/images/site/filling-line.webp";
import groveAerial from "@/assets/images/site/grove-aerial.webp";
import labTasting from "@/assets/images/site/lab-tasting.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import type { Metadata } from "next";
import Image from "next/image";
import heritage from "@/assets/images/heritage.jpg";
import orzetaGroveCrates from "@/assets/images/story/orzeta-grove-crates.webp";
import studioFront from "@/assets/images/private-label/studio-front.jpg";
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
import { grades, markets, marketSlug, type Market } from "@/content/catalog";
import { commercial } from "@/content/commercial";
import { fill, getSiteCopy } from "@/content/copy";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { countryName } from "@/lib/route-names";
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

/** OLIVED Studio, the online label designer (app/studio). */
const STUDIO = "/studio";
/** Export regions, in the order of the markets page. */
const REGIONS: Market["region"][] = ["europe", "americas", "gulf", "asia", "oceania"];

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
 * The home page, told in eleven chapters after the opening:
 *  01 The origin (Tunisia, the land)        07 OLIVED Studio (the online label designer)
 *  02 The legacy (the family, 1916 → today) 08 The signature (the ORZETA range)
 *  03 The strength (scale, Sfax → world)    09 Global export (the destinations)
 *  04 The craft (harvest → shipment)        10 The dialogue (questions and answers)
 *  05 The promise (quality, certifications) 11 The next chapter (the quote form, #export-enquiry,
 *  06 The possibilities (bulk, ORZETA,          which the header's quote button opens)
 *     private label)
 * Chapter labels and lines: content/copy (homeChapters) and the dictionary.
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
    { id: "studio", n: 7, title: t.privateLabel.studio.eyebrow },
    { id: "signature", n: 8, title: ch.signature.label },
    { id: "export", n: 9, title: t.home.export.eyebrow },
    { id: "dialogue", n: 10, title: ch.dialogue.label },
    { id: "export-enquiry", n: 11, title: ch.nextChapter.label },
  ];
  const href = (path: string) => localizeHref(locale, path);
  // The house motto ("Old Lands, Infinite Value, Every Drop."), already translated in every language.
  const motto = l.hero.title[1]!;
  const heroTitle = motto.charAt(0).toLocaleUpperCase(locale) + motto.slice(1);
  const verified = l.edge.cards[2];
  const hx = copy.homeExtra;
  const studio = t.privateLabel.studio;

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
            <div className="ux-actions">
              <Button href={href("/maison/history")} label={copy.routes.maisonHistory.name} variant="ghost" />
            </div>
          </div>
        </div>
      </Band>

      {/* 02 The legacy: the family, from 1916 to today */}
      <PhotoBand
        id="legacy"
        image={ancientOliveTrunk}
        n={2}
        tag={ch.legacy.label}
        title={ch.legacy.title}
        text={l.house.text}
        // The family and the founding; the third chapter (scale, exports) is told by 03 and its figures.
        cards={l.house.chapters.slice(0, 2).map((c) => ({ title: c.title, text: c.text, kicker: c.year }))}
        actions={[{ href: href("/maison/history"), label: l.hero.link }]}
      />

      {/* 03 The strength: rooted in Sfax, exporting to the world */}
      <Band id="strength" n={3} tag={ch.strength.label} title={ch.strength.title}>
        <Figures items={l.house.stats.map(figure)} />
        <div className="ux-feature ux-feature-reverse">
          <div className="ux-feature-media">
            <Image src={millDecanters} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            {[
              [hx.strength.millTitle, hx.strength.millText],
              [hx.strength.teamTitle, hx.strength.teamText],
            ].map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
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
      </Band>

      {/* 07 OLIVED Studio: the online label designer */}
      <Band id="studio" n={7} tone="card" tag={studio.eyebrow} title={studio.title} lead={studio.text}>
        <div className="ux-feature ux-studio">
          <div className="ux-feature-media">
            <Image src={studioFront} alt={studio.shots[1]!.alt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <ul className="ux-checks">
              {studio.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p>{studio.account}</p>
            <div className="ux-actions">
              <Button href={STUDIO} label={studio.button} />
              <Button href={href("/private-label/label-design")} label={copy.routes.privateLabelStudio.name} variant="ghost" />
            </div>
          </div>
        </div>
      </Band>

      {/* 08 The signature: the ORZETA range */}
      <Band
        id="signature"
        n={8}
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

      {/* 09 Global export: the destinations we ship to */}
      <Band
        id="export"
        n={9}
        tone="dark"
        tag={t.home.export.eyebrow}
        title={t.home.export.title}
        lead={t.home.export.lead}
        side={<Button href="#export-enquiry" label={t.home.export.cta} />}
      >
        <div className="ux-regions">
          {REGIONS.map((region) => (
            <section key={region} aria-labelledby={`export-${region}`}>
              <h3 id={`export-${region}`}>{copy.privateLabelMarkets.regions[region]}</h3>
              <ul>
                {markets
                  .filter((m) => m.region === region)
                  .map((m) => ({ m, name: countryName(m.code, locale) }))
                  .sort((a, b) => a.name.localeCompare(b.name, locale))
                  .map(({ m, name }) => (
                    <li key={m.code}>
                      <a href={href(`/private-label/markets/${marketSlug(m.code)}`)}>{name}</a>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
        <ul className="ux-export-features">
          {t.home.export.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <p className="ux-export-note">
          {copy.privateLabelMarkets.other}{" "}
          <a href={href("/private-label/markets")}>
            {copy.routes.privateLabelMarkets.name} <span aria-hidden="true">→</span>
          </a>
        </p>
      </Band>

      {/* 10 The dialogue: questions and answers */}
      <Band id="dialogue" n={10} tag={ch.dialogue.label} title={ch.dialogue.title}>
        <div className="ux-subhead">
          <h3>{t.bulk.process.title}</h3>
        </div>
        <Steps items={t.bulk.process.steps} />
        <Faq items={[hx.faq.q1, t.bulk.faq.items[0]!, hx.faq.q2, hx.faq.q3, hx.faq.q4, hx.faq.q5, hx.faq.q6]} />
      </Band>

      {/* 11 The next chapter: the quote form */}
      <Closing id="export-enquiry" n={11} tag={ch.nextChapter.label} title={ch.nextChapter.title} text={l.start.text}>
        <EnquiryForm source="home" t={t.form} />
      </Closing>
    </UxPage>
  );
}
