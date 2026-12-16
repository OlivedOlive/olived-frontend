import harvestArchive from "@/assets/images/site/harvest-archive.webp";
import sfaxOrchardsArchive from "@/assets/images/site/sfax-orchards-archive.webp";
import type { Metadata } from "next";
import Image from "next/image";
import millennialTrees from "@/assets/images/millennial-trees.jpg";
import harvestTrailer from "@/assets/images/story/harvest-trailer.webp";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import oliveTreeSunset from "@/assets/images/story/olive-tree-sunset.webp";
import orzetaGroveCrates from "@/assets/images/story/orzeta-grove-crates.webp";
import { Facts, Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { figures } from "@/content/catalog";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/maison/history";
/** Photos in the order of the dictionary's chapters: Tunisia's four, then the house's three. */
const COUNTRY_PHOTOS = [oliveBranchSea, oliveTreeSunset, sfaxOrchardsArchive, millennialTrees];
const HOUSE_PHOTOS = [harvestArchive, harvestTrailer, orzetaGroveCrates];

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

type Chapter = { year: string; title: string; text: string; alt: string };

function Timeline({ chapters, photos }: { chapters: readonly Chapter[]; photos: typeof COUNTRY_PHOTOS }) {
  return (
    <ol className="s-timeline">
      {chapters.map((ch, i) => (
        <li key={ch.year}>
          <div className="s-timeline-year">{ch.year}</div>
          <div className="s-timeline-body">
            <h3>{ch.title}</h3>
            <p>{ch.text}</p>
          </div>
          {photos[i] && (
            <div className="s-timeline-photo">
              <Image src={photos[i]} alt={ch.alt} sizes="(max-width: 900px) 100vw, 30vw" placeholder="blur" />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}

export default async function HistoryPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const c = copy.maisonHistory;
  const land = t.home.landing;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      cta={{ title: t.maison.final.title.replace(/\*/g, "").replace(/\n/g, " "), text: t.maison.final.sub, primary: { href: contactHref(href, {}), label: t.common.requestQuote } }}
    >
      <Section>
        <Facts
          items={[
            { label: t.maison.figures[0]!, value: String(figures.exportingSince) },
            { label: land.house.chapters[0]!.title, value: String(figures.founded) },
            { label: t.maison.figures[1]!, value: String(figures.generations) },
            { label: t.maison.figures[3]!, value: `${figures.countries}+` },
          ]}
        />
      </Section>

      <Section id="tunisia" tone="cream" eyebrow={land.tunisia.storyTag} title={c.countryTitle} lead={land.tunisia.text}>
        <Timeline chapters={land.tunisia.chapters} photos={COUNTRY_PHOTOS} />
      </Section>

      <Section id="house" eyebrow={land.house.storyTag} title={c.houseTitle} lead={land.house.text}>
        <Timeline chapters={land.house.chapters} photos={HOUSE_PHOTOS} />
      </Section>
    </SubPage>
  );
}
