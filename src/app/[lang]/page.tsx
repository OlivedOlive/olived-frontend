import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import bulkHarvest from "@/assets/images/bulk-olives-harvest.jpg";
import bulkVessel from "@/assets/images/bulk/bulk-vessel.webp";
import evoo from "@/assets/images/evoo-conventional.jpg";
import flexitank from "@/assets/images/format-flexitank.jpg";
import heritage from "@/assets/images/heritage.jpg";
import groveRowsTunisia from "@/assets/images/story/grove-rows-tunisia.webp";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import laboratory from "@/assets/images/laboratory.jpg";
import orzetaPet from "@/assets/images/orzeta-pet.webp";
import orzetaTin from "@/assets/images/orzeta-tin.webp";
import { PrivateLabelMark } from "@/components/landing/PrivateLabelMark";
import millennialTrees from "@/assets/images/millennial-trees.jpg";
import qualityHero from "@/assets/images/quality-hero.jpg";
import groves from "@/assets/images/groves-harvest.jpg";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import harvestTrailer from "@/assets/images/story/harvest-trailer.webp";
import oliveTreeSunset from "@/assets/images/story/olive-tree-sunset.webp";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import orzetaGroveCrates from "@/assets/images/story/orzeta-grove-crates.webp";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { Faq } from "@/components/landing/Faq";
import { HouseStory } from "@/components/landing/HouseStory";
import { LandingEffects } from "@/components/landing/LandingEffects";
import { icons, Lines, SplitButton, Tag } from "@/components/landing/parts";
import { Process } from "@/components/landing/Process";
import { RangeAccordion } from "@/components/landing/RangeAccordion";
import { StoryTimeline } from "@/components/landing/StoryTimeline";
import { Wordmark } from "@/components/landing/Wordmark";
import { orzetaBottles, OrzetaBottles } from "@/components/OrzetaBottles";
import { alternates, localizeHref, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { openGraphDefaults, site } from "@/lib/site";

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

const organizationJsonLd = (description: string) => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: `${site.url}/`,
  description,
  foundingDate: "1916",
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressCountry: site.address.countryCode,
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+216-92-300-800",
    email: site.email,
    contactType: "sales",
    availableLanguage: [...locales],
  },
});

// Numbers and links stay here; their labels come from the dictionary in the same order.
const offerLinks = ["/bulk-olive-oil", "/packaged-products", "/private-label"];
const offerIcons = [icons.plus, icons.leaf, icons.doc];
const edgeIcons = [icons.leaf, icons.scale, icons.check, icons.globe];
const processThumbs = [olivesHandCrate, bulkHarvest, evoo, laboratory, bulkVessel];
const rangeImages = [orzetaBottles.sun, orzetaBottles.grove, orzetaBottles.organic];

/** One photo per packaging tab; glass (null) shows each signature's own bottle. */
const packImages = [null, orzetaPet, orzetaTin];

const formatNumber = (n: number) => n.toLocaleString("en-US");

/** One photo per chapter of the OLIVED story, in the order of the dictionary's chapters. */
const STORY_PHOTOS = [harvestLadder, harvestTrailer, orzetaGroveCrates];

/** One photo per chapter of olive oil in Tunisia: Carthage, Rome, the Sfax plantations, today's harvest. */
const TUNISIA_PHOTOS = [oliveBranchSea, oliveTreeSunset, groveRowsTunisia, millennialTrees];

/** Units written straight after the number ("40+", "30%"); words get a space ("1,500 ha"). */
const tightUnit = (unit: string) => unit === "+" || unit === "%";

/**
 * The home page: a hero, then Tunisia and its olive oil, the OLIVED story, the offer and the process,
 * and the range, advantages, questions and quote form to finish. The scroll behaviour
 * (smooth scrolling, reveals, parallax) is added by LandingEffects; styles are in landing.css.
 */
export default async function HomePage() {
  const { locale, t } = await getDictionary();
  const l = t.home.landing;
  const href = (path: string) => localizeHref(locale, path);

  const offerCard = (index: number) => {
    const card = l.offer.cards[index];
    return (
      <Link href={href(offerLinks[index])} className="ld-tile ld-card" data-rv>
        <i className="ld-icon">{offerIcons[index]}</i>
        <h3>{card.title}</h3>
        <p>{card.text}</p>
      </Link>
    );
  };

  return (
    <div className="ld">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(t.meta.siteDescription)).replace(/</g, "\\u003c") }}
      />
      <LandingEffects />

      {/* ===== HERO ===== */}
      <section className="ld-hero ld-photo" id="home">
        <Image src="/hero-poster.webp" alt="" fill priority sizes="100vw" data-parallax />
        <div className="ld-hero-top" data-rv-group>
          <Lines as="h1" lines={l.hero.title} initials={locale === "ar" ? [] : [1]} />
          <Link href={href("/maison")} className="ld-link" data-rv>
            {l.hero.link} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="ld-hero-card" data-rv>
          <div className="ld-hero-thumb">
            <Image src={orzetaBottles.grove} alt={l.hero.bottleAlt} sizes="90px" />
          </div>
          <div>
            <h2>{l.hero.card.title}</h2>
            <p>{l.hero.card.text}</p>
            <SplitButton href="#export-enquiry" light>
              {l.hero.card.button}
            </SplitButton>
          </div>
        </div>
        <Wordmark text={l.wordmark} />
      </section>

      {/* ===== 01 TUNISIA: the land, then olive oil through the ages ===== */}
      <section className="ld-section ld-house">
        <div className="ld-center" data-rv-group>
          <Tag n={1}>{l.tunisia.tag}</Tag>
          <Lines lines={l.tunisia.title} />
        </div>

        <div className="ld-grove" data-grove>
          <div className="ld-grove-frame">
            <Image src={heritage} alt={l.tunisia.groveAlt} fill sizes="100vw" className="ld-grove-img" />
            <div className="ld-grove-shade" />
          </div>
          <p className="ld-grove-caption">{l.tunisia.caption}</p>
          <ul className="ld-grove-stats" data-rv-group>
            {l.tunisia.stats.map((stat) => (
              <li key={stat.unit} className="ld-grove-stat" data-rv>
                <strong>
                  <span className="count-up" data-target={stat.value}>{formatNumber(stat.value)}</span>
                  {tightUnit(stat.unit) ? stat.unit : <> {stat.unit}</>}
                </strong>
                <span>{stat.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="ld-bigtext" data-scrolltext>
          {l.tunisia.text.split(" ").map((word, i) => (
            <span key={i}>{word} </span>
          ))}
        </p>

        <div className="ld-story">
          <div className="ld-center" data-rv-group>
            <p className="ld-story-tag" data-rv>{l.tunisia.storyTag}</p>
          </div>
          <div data-rv-group>
            <div data-rv>
              <StoryTimeline chapters={l.tunisia.chapters} photos={TUNISIA_PHOTOS} labels={l.house.storyNav} />
            </div>
          </div>
        </div>
      </section>

      {/* ===== 02 THE HOUSE: the OLIVED story, told while scrolling ===== */}
      <HouseStory
        heading={
          <>
            <Tag n={2} light>
              {l.house.tag}
            </Tag>
            <Lines lines={l.house.title} />
          </>
        }
        text={l.house.text}
        image={groves}
        imageAlt={l.house.groveAlt}
        caption={l.house.caption}
        stats={l.house.stats}
        storyTag={l.house.storyTag}
        chapters={l.house.chapters}
        photos={STORY_PHOTOS}
      />

      {/* ===== 03 OUR OFFER ===== */}
      <section className="ld-section" id="sourcing">
        <div className="ld-head" data-rv-group>
          <div>
            <Tag n={3}>{l.offer.tag}</Tag>
            <Lines lines={l.offer.title} soft />
          </div>
          <div className="ld-head-side" data-rv>
            <SplitButton href="#export-enquiry">{l.offer.button}</SplitButton>
          </div>
        </div>
        {/* Row 1: gap, bulk card, bulk photo, gap. Row 2: ORZETA card, bottles, private label photo, private label card.
            The two photos load eagerly: they are the largest images on screen when the page is opened or
            reloaded at this section (for example from the header's link to #sourcing). */}
        <div className="ld-bento" data-rv-group>
          <div className="ld-tile-empty" />
          {offerCard(0)}
          <div className="ld-tile ld-photo" data-rv>
            <Image src={flexitank} alt={l.offer.photoAlts[0]} fill loading="eager" sizes="(max-width: 900px) 100vw, 25vw" data-parallax />
          </div>
          <div className="ld-tile-empty" />
          {offerCard(1)}
          <div className="ld-tile ld-bottles" data-rv>
            <OrzetaBottles alts={{ sun: l.offer.photoAlts[1], grove: "", organic: "" }} />
          </div>
          <div className="ld-tile ld-photo" data-rv style={{ background: "#F4EFE3", display: "grid", placeItems: "center", padding: "10%" }}>
            <PrivateLabelMark locale={locale} id="home-pl-mark" title={l.offer.photoAlts[2]} />
          </div>
          {offerCard(2)}
        </div>
      </section>

      {/* ===== 04 THE PROCESS ===== */}
      <Process
        steps={l.process.steps}
        thumbs={processThumbs}
        background={<Image src={qualityHero} alt="" fill sizes="100vw" />}
        tag={
          <Tag n={4} light>
            {l.process.tag}
          </Tag>
        }
      />

      {/* ===== 05 THE ORZETA RANGE ===== */}
      <section className="ld-section">
        <RangeAccordion
          rows={l.range.rows}
          images={rangeImages}
          tabs={l.range.tabs}
          formats={l.range.formats}
          packs={l.range.packs}
          packImages={packImages}
          useLabel={l.range.useLabel}
          formatsLabel={l.range.formatsLabel}
          heading={
            <div>
              <Tag n={5}>{l.range.tag}</Tag>
              <Lines lines={l.range.title} soft />
            </div>
          }
          button={<SplitButton href={href("/packaged-products")}>{l.range.button}</SplitButton>}
        />
      </section>

      {/* ===== 06 OUR ADVANTAGE ===== */}
      <section className="ld-edge ld-photo">
        <Image src={millennialTrees} alt="" fill sizes="100vw" data-parallax />
        <div className="ld-edge-top" data-rv-group>
          <Tag n={6} light>
            {l.edge.tag}
          </Tag>
          <Lines lines={l.edge.title} />
        </div>
        <div className="ld-edge-cards" data-rv-group>
          {l.edge.cards.map((card, i) => (
            <div className="ld-glass" key={card.title} data-rv>
              <i className="ld-icon ld-icon-lime">{edgeIcons[i]}</i>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== 07 HELP ===== */}
      <section className="ld-section ld-help">
        <div className="ld-center" data-rv-group>
          <Tag n={7}>{l.help.tag}</Tag>
          <Lines lines={l.help.title} soft />
        </div>
        <Faq items={t.bulk.faq.items} />
      </section>

      {/* ===== 08 GET STARTED + QUOTE FORM ===== */}
      <section className="ld-start ld-photo scroll-mt-[100px]" id="export-enquiry">
        <Image src={heritage} alt="" fill sizes="100vw" data-parallax />
        <div className="ld-start-panel" data-rv-group>
          <Tag n={8} light>
            {l.start.tag}
          </Tag>
          <Lines lines={[l.start.title]} />
          <p className="ld-start-text" data-rv>
            {l.start.text}
          </p>
          <div data-rv>
            <EnquiryForm source="home" t={t.form} />
          </div>
        </div>
      </section>
    </div>
  );
}
