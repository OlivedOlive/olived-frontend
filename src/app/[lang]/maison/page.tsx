import type { Metadata } from "next";
import type { StaticImageData } from "next/image";
import companyFilm from "@/assets/images/company-film.webp";
import containerShip from "@/assets/images/site/container-ship.webp";
import groveRows from "@/assets/images/company/grove-rows.webp";
import groveRowsTunisia from "@/assets/images/story/grove-rows-tunisia.webp";
import harvestArchive from "@/assets/images/site/harvest-archive.webp";
import millDecanter from "@/assets/images/company/mill-decanter.webp";
import millKneadingLine from "@/assets/images/company/mill-kneading-line.webp";
import millTeam from "@/assets/images/company/mill-team.webp";
import oilPour from "@/assets/images/company/oil-pour.webp";
import oilSeparator from "@/assets/images/company/oil-separator.webp";
import olivePicking from "@/assets/images/mill-4.jpg";
import olivesHandCrate from "@/assets/images/story/olives-hand-crate.webp";
import olivesHands from "@/assets/images/company/olives-hands.webp";
import olivesWashing from "@/assets/images/company/olives-washing.webp";
import tanksAisle from "@/assets/images/company/tanks-aisle.webp";
import tanksHall from "@/assets/images/company/tanks-hall.webp";
import tanksPolished from "@/assets/images/company/tanks-polished.webp";
import tanksSteel from "@/assets/images/company/tanks-steel.webp";
import Image from "next/image";
import Link from "next/link";
import { QuoteSection } from "@/components/forms/QuoteSection";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { CountUp } from "@/components/site/CountUp";
import { HeroVideo, type VideoSource } from "@/components/site/HeroVideo";
import { Button, Heading, Tag, UxPage } from "@/components/site/ui";
import { figures } from "@/content/catalog";
import { rich } from "@/i18n/rich";
import { alternates } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPageContext } from "@/lib/page-context";
import { linkName } from "@/lib/route-names";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.maison.title },
    description: t.meta.maison.description,
    alternates: alternates(locale, "/maison"),
  };
}

/** What OLIVED sells: the three pages at the foot of the opening photo. */
const OFFERS = ["/bulk-olive-oil", "/packaged-products", "/private-label"];

/** Photos of the story's three moments: the old harvest, the mill, the hands of today. */
const storyPhotos = [harvestArchive, millTeam, olivesHands];

/**
 * The company in four sections: key figures, groves and mill, story, and the request form.
 * The menu links to them by their ids (lib/site.ts navItems).
 */
/** The film of the opening (public/videos): the large copy from 1281 px, WebM first where the browser plays it. */
const FILM: VideoSource[] = [
  { src: "/videos/company-1080.webm", type: "video/webm", media: "(min-width: 1281px)" },
  { src: "/videos/company-1080.mp4", type: "video/mp4", media: "(min-width: 1281px)" },
  { src: "/videos/company-720.webm", type: "video/webm" },
  { src: "/videos/company-720.mp4", type: "video/mp4" },
];

export default async function CompanyPage() {
  const { t, copy, names, href, locale } = await getPageContext();
  const c = copy.company;
  const g = copy.maisonGroves;
  const n = (v: number) => v.toLocaleString(locale === "ar" ? "en-US" : locale);
  const varieties = t.maison.heritage.varieties.split("·").map((v) => v.trim());

  // Every number has one place on this page: capacity here, dates in the story, methods in the mill.
  const capacity = [
    { value: n(figures.hectares), ...c.figures.items.hectares, photo: groveRows },
    { value: n(figures.extractionTonnesPerDay), ...c.figures.items.extraction, photo: olivesWashing },
    { value: n(figures.storageTonnes), ...c.figures.items.storage, photo: tanksAisle },
    { value: n(figures.tonnesPerYear), ...c.figures.items.tonnes, photo: oilPour },
    { value: `${figures.countries}+`, ...c.figures.items.countries, photo: containerShip },
  ];
  const story = [
    { value: String(figures.founded), ...c.story.items.family },
    { value: String(figures.exportingSince), ...c.story.items.founded },
    { value: String(figures.generations), ...c.story.items.generations },
  ];
  const land: { title: string; value: string; label: string; text: string; photos: StaticImageData[]; varieties?: string[] }[] = [
    { title: g.grovesTitle, value: String(varieties.length), ...c.groves.items.groves, photos: [groveRowsTunisia, olivePicking, olivesHandCrate], varieties },
    { title: g.millTitle, value: `${figures.maxMillingCelsius} °C`, ...c.groves.items.mill, photos: [millKneadingLine, millDecanter, oilSeparator] },
    { title: g.storageTitle, ...c.groves.items.storage, photos: [tanksHall, tanksSteel, tanksPolished] },
  ];

  return (
    <UxPage className="ux-company">
      <header className="ux-hero ux-hero-home ux-hero-full">
        <div className="co-hero">
          {/* The film's first frame shows at once and stays for visitors who get no film. */}
          <Image src={companyFilm} alt="" fill preload fetchPriority="high" sizes="100vw" placeholder="blur" />
          <HeroVideo sources={FILM} poster={companyFilm.src} labels={{ pause: copy.ui.pauseFilm, play: copy.ui.playFilm }} />
          <div className="co-hero-words">
            <div>
              <h1 className="ux-eyebrow">{t.common.nav.maison}</h1>
              <p className="co-vision">{rich(c.vision)}</p>
            </div>
            <div className="co-hero-foot">
              <p className="co-commitment">{c.commitment}</p>
              <div className="ux-actions">
                <Button href="#request" label={t.common.requestQuote} variant="light" />
                <Button href="#figures" label={c.figures.name} variant="ghost-light" />
              </div>
            </div>
          </div>
          <ul className="co-offers">
            {OFFERS.map((path) => (
              <li key={path}>
                <Link href={href(path)}>
                  {linkName(path, names).name} <i aria-hidden="true">→</i>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section id="figures" className="co-section" aria-labelledby="figures-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.figures.name}</Tag>
            <Heading id="figures-title">{c.figures.title}</Heading>
          </div>
          <p className="co-lead">{c.figures.text}</p>
        </div>
        <ol className="co-cards">
          {capacity.map((card, i) => (
            <li key={card.verb}>
              <CompanyPhoto src={card.photo} sizes="(max-width: 900px) 45vw, 20vw" />
              <h3>{card.verb}</h3>
              <p className="co-number">
                <strong>
                  <CountUp value={card.value} index={i} />
                </strong>{" "}
                {card.label}
              </p>
              <p className="co-text">{card.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="groves" className="co-section co-tinted" aria-labelledby="groves-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.groves.name}</Tag>
            <Heading id="groves-title">{c.groves.title}</Heading>
          </div>
          <p className="co-lead">{c.groves.text}</p>
        </div>
        <ul className="co-places">
          {land.map((part) => (
            <li key={part.title}>
              <div className="co-mosaic">
                {part.photos.map((photo, i) => (
                  <CompanyPhoto key={photo.src} src={photo} sizes={i ? "(max-width: 900px) 33vw, 12vw" : "(max-width: 900px) 66vw, 22vw"} />
                ))}
              </div>
              <h3>{part.title}</h3>
              <p className="co-text">{part.text}</p>
              <dl className="co-fact">
                <dt>{part.label}</dt>
                <dd>{part.value}</dd>
              </dl>
              {part.varieties && <p className="co-names">{part.varieties.join(" · ")}</p>}
            </li>
          ))}
        </ul>
        <div className="co-note">
          <p>{g.lead}</p>
          <Button href={href("/maison/groves-and-mill")} label={copy.routes.maisonGroves.name} variant="ghost" />
        </div>
      </section>

      <section id="story" className="co-section" aria-labelledby="story-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{c.story.name}</Tag>
            <Heading id="story-title">{c.story.title}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{c.story.text}</p>
            <Button href={href("/maison/history")} label={copy.routes.maisonHistory.name} variant="ghost" />
          </div>
        </div>
        <ol className="co-timeline">
          {story.map((moment, i) => (
            <li key={moment.label}>
              <p className="co-value">
                <CountUp value={moment.value} index={i} />
              </p>
              <h3>{moment.label}</h3>
              <p className="co-text">{moment.text}</p>
              <CompanyPhoto src={storyPhotos[i]!} sizes="(max-width: 900px) 100vw, 32vw" />
            </li>
          ))}
        </ol>
      </section>

      {/* The backend knows the sources home, contact and bulk. */}
      <QuoteSection source="contact" id="request" n={4} tag={t.common.requestQuote} />
    </UxPage>
  );
}
