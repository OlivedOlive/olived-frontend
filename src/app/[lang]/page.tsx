import { filmSources } from "@/content/films";
import type { Metadata } from "next";
import { Noto_Naskh_Arabic, Playfair_Display } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import containerShip from "@/assets/images/site/container-ship.webp";
import homeFilm from "@/assets/images/home-film.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import orzetaTrio from "@/assets/images/site/orzeta-trio.webp";
import privateLabelLogo from "@/assets/images/site/private-label-logo.webp";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { ProofTable } from "@/components/site/ProofTable";
import { HeroVideo } from "@/components/site/HeroVideo";
import { LineIcon } from "@/components/site/LineIcon";
import { Steps } from "@/components/site/blocks";
import { StudioDemo } from "@/components/site/StudioDemo";
import { CountUp } from "@/components/site/CountUp";
import { WorldMap } from "@/components/site/WorldMap";
import { Band, Button, Figures, Heading, Tag, Tiles, UxPage } from "@/components/site/ui";
import { bulkFormats, EVOO_LIMITS, exportSlug, figures, markets } from "@/content/catalog";
import { alternates, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { EDITOR } from "@/lib/studio/i18n/editor";
import type { StudioLocale } from "@/lib/studio/i18n/config";
import { rich } from "@/i18n/rich";
import { contactHref, getPageContext } from "@/lib/page-context";
import { countryName, linkName } from "@/lib/route-names";
import { openGraphDefaults, site } from "@/lib/site";
import { listedPages } from "@/lib/site-pages";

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
 * The home page: seven sections and no more, each with room around it and one subject.
 *  1 What OLIVED sells, and the production figures
 *  2 Business solutions: bulk, ORZETA, private label
 *  3 Quality: who vouches for the oil, and the limits each lot is measured against
 *  4 From the groves to the buyer's port, in five steps
 *  5 Export: the map, and four numbers: countries, formats, terms, label rules
 *  6 The label designed online: the visitor's brand on a 3D bottle, and the way to private label
 *  7 The quote form (#quote), beside the four steps of a purchase and the direct contacts
 * The questions, the export details, the calculators and the guides have their own
 * pages: /solutions#tools lists them all.
 */
const FILM = filmSources("harvest");
/** The limits a buyer asks about first; the laboratory page explains all eight. */
const LIMITS = ["acidity", "peroxide", "k232", "k268", "defects"] as const;

// The opening title only: an elegant serif, with its own Arabic face. Latin, Turkish and Russian letters come from Playfair.
const titleSerif = Playfair_Display({ subsets: ["latin"], weight: "variable", variable: "--font-title", display: "swap", adjustFontFallback: false });
const titleArabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: "variable", variable: "--font-title-arabic", display: "swap", preload: false, adjustFontFallback: false });

export default async function HomePage() {
  const { t, copy, href, names, locale } = await getPageContext();
  const b = copy.business;
  const l = t.home.landing;
  const s = b.solutions;
  const stats = t.home.stats.labels;
  const lab = copy.qualityLaboratory;
  const e = b.export;
  const studio = t.privateLabel.studio;
  const [opening, promise] = copy.homeExtra.hero.title.split("\n");
  // The regions of the map with the export pages of their countries. Three names come from the language itself.
  const UN = { americas: "003", south: "005", africa: "002" } as const;
  const listed = await listedPages();
  const regions = (["europe", "americas", "gulf", "asia", "oceania", "south", "africa"] as const).map((id) => ({
    id,
    name: id in UN ? countryName(UN[id as keyof typeof UN], locale) : copy.privateLabelMarkets.regions[id as "europe" | "gulf" | "asia" | "oceania"],
    countries: markets
      .filter((m) => (m.code === "BR" ? "south" : m.region) === id && listed(`/global-export/${exportSlug(m.code)}`))
      .map((m) => ({ code: m.code, href: href(`/global-export/${exportSlug(m.code)}`), name: countryName(m.code, locale) }))
      .sort((x, y) => x.name.localeCompare(y.name, locale)),
  }));
  const [aim, way] = b.hero.mission.split("\n");

  return (
    <UxPage className="ux-home">
      {/* The opening: the film in a frame between the white menu and the white line of the three solutions. */}
      <header className={`ux-hero ux-hero-home ux-hero-full ux-hero-framed ${titleSerif.variable} ${titleArabic.variable}`}>
        <div className="co-hero co-hero-film">
          {/* The film's first frame shows at once and stays for visitors who get no film. */}
          <Image src={homeFilm} alt="" fill preload fetchPriority="high" sizes="100vw" placeholder="blur" />
          <HeroVideo sources={FILM} labels={{ pause: copy.ui.pauseFilm, play: copy.ui.playFilm }} />
          <div className="co-hero-words">
            <div>
              {/* The company's commitment, one sentence: its first words large, the rest in a light type; the mission stands beside it. */}
              <h1 className="co-vision co-vision-strong">
                {rich(opening!)} <span className="co-vision-rest">{promise}</span>
              </h1>
            </div>
            <div className="co-hero-foot">
              <p className="co-commitment">{rich(aim!)}</p>
              <p className="co-commitment co-mission-way">{way}</p>
              <div className="ux-actions">
                <Button href="#quote" label={t.common.requestQuote} />
                <Button href={contactHref(href, { interest: "sample" })} label={t.common.categories.sample} variant="ghost" />
              </div>
            </div>
          </div>
        </div>
        <ul className="co-offers co-offers-icons">
          {([["/bulk-olive-oil", "container", s.bulk.who], ["/packaged-products", "bottle", s.orzeta.who], ["/private-label", "label", s.label.who]] as const).map(([path, icon, who]) => (
            <li key={path}>
              <Link href={href(path)}>
                <span>
                  <LineIcon name={icon} />
                  <span>
                    {linkName(path, names).name}
                    <small>{who}</small>
                  </span>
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
              { value: "1,500", label: stats[0]!, icon: "tree" },
              { value: "180", label: stats[3]!, icon: "gauge" },
              { value: "3,000", label: stats[1]!, icon: "drop" },
              { value: "900", label: stats[2]!, icon: "tank" },
            ]}
          />
          <p className="ux-figures-note">{b.quality.capacityNote}</p>
        </div>
      </header>

      <Band
        id="solutions"
        tag={copy.routes.solutions.name}
        title={s.title}
        lead={b.hero.lead}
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

      <Band
        id="quality"
        tone="card"
        tag={b.quality.label}
        title={b.quality.title}
        lead={b.quality.note}
        side={<Button href={href("/quality/certifications")} label={copy.routes.qualityCertifications.name} variant="ghost" />}
      >
        <ProofTable compact />
        <div className="home-limits">
          <div className="home-limits-head">
            <h3>{lab.tableTitle}</h3>
            <Button href={href("/quality/laboratory")} label={copy.routes.qualityLaboratory.name} variant="text" />
          </div>
          <dl>
            {LIMITS.map((key) => {
              const { limit, unit } = EVOO_LIMITS.find((x) => x.key === key)!;
              return (
                <div key={key}>
                  <dt>{lab.limits[key].name}</dt>
                  <dd>
                    <strong dir="ltr">{limit.replace("= ", "")}{unit && <small> {unit}</small>}</strong>
                    <span>{lab.limits[key].meaning}</span>
                  </dd>
                </div>
              );
            })}
          </dl>
          <p className="s-note">{lab.tableNote}</p>
        </div>
      </Band>

      <Band id="grove">
        <div className="ux-feature">
          <div className="ux-feature-media">
            <Image src={millDecanters} alt={copy.trustCentre.c2} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <div>
              <Tag>{b.grove.label}</Tag>
              <Heading id="grove-title">{b.grove.title}</Heading>
              <p className="ux-lead">{b.grove.lead}</p>
            </div>
            <div className="ux-actions">
              <Button href={href("/maison/groves-and-mill")} label={copy.routes.maisonGroves.name} />
              <Button href={href("/maison/history")} label={copy.routes.maisonHistory.name} variant="ghost" />
            </div>
          </div>
        </div>
        <div className="home-process">
          <Steps items={l.process.steps.map((step) => ({ title: step.title, text: step.text, kicker: step.name }))} />
        </div>
      </Band>

      <section id="export" className="ux-band ux-alt home-export" aria-labelledby="export-title">
        <div className="ux-wrap">
          <div className="ux-head">
            <div className="ux-head-main">
              <Tag>{copy.routes.globalExport.name}</Tag>
              <Heading id="export-title">{b.pages.exportTitle}</Heading>
            </div>
            <div className="ux-head-side">
              <p className="ux-lead">{e.regionsText}</p>
              <div className="ux-actions">
                <Button href={href("/global-export")} label={copy.routes.globalExport.name} />
                <Button href={href("/global-export/shipping-times")} label={linkName("/global-export/shipping-times", names).name} variant="ghost" />
              </div>
            </div>
          </div>
          <WorldMap regions={regions} home={countryName("TN", locale)} locale={locale} quote={t.common.requestQuote} page={copy.routes.globalExport.name}
            find={{ search: copy.labelChecker.search, none: copy.labelChecker.none }}>
            {/* Four small cards on the seas of the map; under it on a small screen. */}
            <dl className="world-cards">
              {(
                [
                  ["globe", `${figures.countries}+`, copy.company.figures.items.countries.label],
                  // The ways to ship: the six bulk formats, and palletised cases.
                  ["container", String(bulkFormats.length + 1), e.formats],
                  ["terms", "6", e.terms],
                  ["label", String(markets.length), e.labels],
                ] as const
              ).map(([icon, value, label], i) => (
                <div key={icon}>
                  <dt>{label}</dt>
                  <dd>
                    <LineIcon name={icon} />
                    <strong dir="ltr"><CountUp value={value} index={i} /></strong>
                  </dd>
                </div>
              ))}
            </dl>
          </WorldMap>
          <p className="home-export-papers">
            <strong>{e.documents}</strong> {copy.qualityDocuments.categories.export.text}
          </p>
        </div>
      </section>

      <Band id="studio">
        <div className="home-studio">
          <div className="ux-feature-copy">
            <div>
              <Tag>{t.common.nav.label}</Tag>
              <Heading id="studio-title">{studio.title}</Heading>
              <p className="ux-lead">{studio.homeText}</p>
            </div>
            <ul className="home-ticks">
              {studio.points.slice(0, 4).map((point) => <li key={point}>{point}</li>)}
            </ul>
            <div>
              <div className="ux-actions">
                <Button href={href("/private-label")} label={t.common.nav.label} />
                <Button href={href("/private-label/logo-preview")} label={linkName("/private-label/logo-preview", names).name} variant="ghost" />
              </div>
            </div>
          </div>
          <StudioDemo l={copy.logoPreview} materials={copy.containerPlanner.materials} preview={EDITOR[locale as StudioLocale].preview} />
        </div>
      </Band>

      <QuoteSection
        source="home"
        id="quote"
        tag={b.quote.label}
        aside={
          <div className="home-buy">
            <h3>{t.bulk.process.title}</h3>
            <ol>
              {t.bulk.process.steps.map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong>
                  <span>{step.text}</span>
                </li>
              ))}
            </ol>
            <p>
              <a href={`mailto:${site.email}`} dir="ltr">{site.email}</a>
              <a href={site.phoneHref} dir="ltr">{site.phoneDisplay}</a>
              <Link href={href("/book-a-call")}>{copy.routes.bookCall.name}</Link>
            </p>
          </div>
        }
      />
    </UxPage>
  );
}
