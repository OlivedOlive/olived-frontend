import type { Metadata } from "next";
import bottlingLine from "@/assets/images/site/bottling-line.webp";
import exportPort from "@/assets/images/site/export-port.webp";
import groveRows from "@/assets/images/company/grove-rows.webp";
import groveTerraces from "@/assets/images/company/grove-terraces.webp";
import harvestArchive from "@/assets/images/site/harvest-archive.webp";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import harvestNets from "@/assets/images/mill-2.jpg";
import harvestWoman from "@/assets/images/millennial-trees.jpg";
import millKneaders from "@/assets/images/company/mill-kneaders.webp";
import millTeam from "@/assets/images/company/mill-team.webp";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import ruins from "@/assets/images/heritage.jpg";
import sfaxOrchardsArchive from "@/assets/images/site/sfax-orchards-archive.webp";
import tanksPolished from "@/assets/images/company/tanks-polished.webp";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { SubPage } from "@/components/site/SubPage";
import { Heading, Tag } from "@/components/site/ui";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/maison/history";
/** Photos of the country's four eras (t.home.landing.tunisia.chapters, same order). */
const ERA_PHOTOS = [oliveBranchSea, ruins, sfaxOrchardsArchive, harvestWoman];
/** Photos of the house's three moments (t.home.landing.house.chapters, same order): a large one, then the smaller. */
const HOUSE_PHOTOS = [
  [harvestArchive, harvestLadder, harvestNets],
  [millTeam, millKneaders, tanksPolished],
  [exportPort, groveRows, bottlingLine],
];

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Two stories: the country's, in four eras on one line, then the family's, moment by moment. */
export default async function HistoryPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.maisonHistory;
  const { tunisia, house } = t.home.landing;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.maison.final.title.replace(/\*/g, "").replace(/\n/g, " "), text: t.maison.final.sub, primary: { href: contactHref(href, {}), label: t.common.requestQuote } }}
    >
      <section id="tunisia" className="co-section co-first" aria-labelledby="tunisia-title">
        <div className="co-panel">
          <div className="co-panel-top">
            <div className="co-panel-copy">
              <Tag>{tunisia.storyTag}</Tag>
              <Heading id="tunisia-title">{c.countryTitle}</Heading>
              <p className="co-lead">{tunisia.text}</p>
            </div>
            <CompanyPhoto src={groveTerraces} sizes="(max-width: 900px) 100vw, 50vw" />
          </div>
          <ol className="co-eras">
            {tunisia.chapters.map((era, i) => (
              <li key={era.year}>
                <CompanyPhoto src={ERA_PHOTOS[i]!} sizes="(max-width: 560px) 100vw, (max-width: 1100px) 50vw, 25vw" />
                <p className="co-era">{era.year}</p>
                <h3>{era.title}</h3>
                <p className="co-text">{era.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="house" className="co-section co-tinted" aria-labelledby="house-title">
        <div className="co-head">
          <div>
            <Tag>{house.storyTag}</Tag>
            <Heading id="house-title">{c.houseTitle}</Heading>
          </div>
          <p className="co-lead">{house.text}</p>
        </div>
        {house.chapters.map((moment, i) => (
          <article key={moment.year} className="co-step">
            <CompanyPhoto src={HOUSE_PHOTOS[i]![0]!} sizes="(max-width: 900px) 100vw, 56vw" className="co-step-main" />
            <div className="co-step-copy">
              <p className="co-value co-year">{moment.year}</p>
              <h3>{moment.title}</h3>
              <p className="co-text">{moment.text}</p>
              <div className="co-step-small">
                {HOUSE_PHOTOS[i]!.slice(1).map((photo) => (
                  <CompanyPhoto key={photo.src} src={photo} sizes="(max-width: 900px) 50vw, 20vw" />
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>
    </SubPage>
  );
}
