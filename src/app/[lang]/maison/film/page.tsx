import { filmSources } from "@/content/films";
import type { Metadata } from "next";
import poster from "@/assets/images/oil-film.webp";
import { FactCards, InfoSection } from "@/components/site/FactBlocks";
import { StorageFilm } from "@/components/site/StorageFilm";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { FilmChapters } from "@/components/site/TopicTools";
import { Button } from "@/components/site/ui";
import { FILM } from "@/content/topic-facts";
import { localizeHref } from "@/i18n/config";
import { site } from "@/lib/site";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/maison/film";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The company film with its steps, and its structured data so search engines can show the video. */
export default async function FilmPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.topics.films;
  const storage = copy.company.groves.items.storage;
  const url = `${site.url}${localizeHref(locale, PATH)}`;
  const video = {
    "@type": "VideoObject",
    name: c.title,
    description: c.lead,
    thumbnailUrl: `${site.url}${poster.src}`,
    uploadDate: FILM.uploaded,
    duration: `PT${FILM.seconds}S`,
    contentUrl: `${site.url}/videos/film-1080.mp4`,
    inLanguage: locale,
    publisher: { "@id": `${site.url}/#organization` },
    hasPart: FILM.chapters.map((start, i) => ({ "@type": "Clip", name: c.chapters[i], startOffset: Math.round(start), endOffset: Math.round(FILM.chapters[i + 1] ?? FILM.seconds), url: `${url}?t=${start}` })),
  };
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#film", label: c.play }} structuredData={[video]}>
      <InfoSection id="film" n={1} eyebrow={c.eyebrow} title={c.filmTitle}>
        <FilmChapters
          l={c}
          starts={FILM.chapters} seconds={FILM.seconds}
          poster={poster.src}
          sources={filmSources("film")}
        />
      </InfoSection>
      <InfoSection id="steps" n={2} eyebrow={c.eyebrow} title={c.pointsTitle} tinted>
        <FactCards numbered items={c.points} />
      </InfoSection>
      <InfoSection id="storage" n={3} eyebrow={c.eyebrow} title={copy.maisonGroves.storageTitle}>
        <div className="topic-clip">
          <StorageFilm labels={{ pause: copy.ui.pauseFilm, play: copy.ui.playFilm }} sizes="(max-width: 1100px) 100vw, 66vw" />
          <div>
            <p className="co-text">{storage.text}</p>
            <dl className="co-fact">
              <dt>{storage.label}</dt>
              <dd>{storage.value}</dd>
            </dl>
            <Button href={href("/quality/storage-and-shelf-life")} label={copy.topics.storage.name} variant="ghost" />
          </div>
        </div>
      </InfoSection>
      <InfoSection id="call" n={4} tinted eyebrow={c.eyebrow} title={c.callTitle} lead={c.callText}>
        <div className="ux-actions"><Button href={href("/book-a-call")} label={copy.routes.bookCall.name} /></div>
      </InfoSection>
      <NextPages ctx={ctx} n={5} pages={["/maison/groves-and-mill", "/quality/traceability", "/tunisian-olive-oil"]} />
    </ToolPage>
  );
}
