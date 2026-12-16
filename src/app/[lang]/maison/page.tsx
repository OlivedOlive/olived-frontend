import ancientOliveTree from "@/assets/images/site/ancient-olive-tree.webp";
import millDecanters from "@/assets/images/site/mill-decanters.webp";
import type { Metadata } from "next";
import Image from "next/image";
import bulkOlivesHarvest from "@/assets/images/bulk-olives-harvest.jpg";
import formatFlexitank from "@/assets/images/format-flexitank.jpg";
import laboratory from "@/assets/images/laboratory.jpg";
import greenOlives from "@/assets/images/story/green-olives.webp";
import harvestLadder from "@/assets/images/story/harvest-ladder.webp";
import oliveBranchSea from "@/assets/images/story/olive-branch-sea.webp";
import oliveTreeSunset from "@/assets/images/story/olive-tree-sunset.webp";
import { SectionIndex } from "@/components/site/SectionIndex";
import { Band, Button, Closing, Figures, Hero, PhotoBand, Tiles, UxPage } from "@/components/site/ui";
import { coverOf } from "@/content/covers";
import { alternates } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { rich } from "@/i18n/rich";
import { getPageContext } from "@/lib/page-context";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getDictionary();
  return {
    title: { absolute: t.meta.maison.title },
    description: t.meta.maison.description,
    alternates: alternates(locale, "/maison"),
  };
}

// Numbers stay here; labels come from the dictionary in the same order.
const figures = ["2006", "4", "1,500", "40+"];

// "Owned groves" was changed to "plantations": olived.tn does not state ownership (see AUDIT.md).
const finalStats = ["1,500", "3,000", "180"];

// One photo per step of the grove-to-shipment chain (t.home.journey.steps, same order).
const journeyImages = [harvestLadder, bulkOlivesHarvest, laboratory, greenOlives, formatFlexitank];

/**
 * Maison: the company. Who we are, the land, the grove-to-shipment chain, the single-source
 * philosophy, then the section's detail pages and the call to action.
 */
export default async function MaisonPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const m = t.maison;
  const journey = t.home.journey;
  const varieties = m.heritage.varieties.split(/\s*·\s*/);

  return (
    <UxPage>
      <Hero
        size="main"
        image={coverOf("/maison")}
        tag={m.hero.eyebrow}
        title={m.hero.title}
        lead={m.heritage.caption}
        actions={[
          { href: "#maison-intro", label: m.hero.scroll },
          { href: href("/maison/history"), label: copy.routes.maisonHistory.name },
        ]}
        stats={figures.map((value, i) => ({ value, label: m.figures[i]! }))}
      />

      {/* 01 — the house */}
      <Band id="maison-intro" n={1} tag={m.intro.label} title={m.intro.title} lead={m.intro.body}>
        <div className="ux-feature" data-rv>
          <div className="ux-feature-media">
            <Image src={millDecanters} alt="" fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <Figures items={finalStats.map((value, i) => ({ value, label: m.final.stats[i]! }))} />
            <div className="ux-actions">
              <Button href={href("/maison/groves-and-mill")} label={copy.routes.maisonGroves.name} />
            </div>
          </div>
        </div>
      </Band>

      {/* 02 — the land */}
      <Band id="patrimoine" n={2} tone="card" tag={m.heritage.label} title={m.heritage.title}>
        <div className="ux-feature ux-feature-reverse" data-rv>
          <div className="ux-feature-media">
            <Image src={ancientOliveTree} alt={m.heritage.imageAlt} fill sizes="(max-width: 900px) 100vw, 50vw" placeholder="blur" />
          </div>
          <div className="ux-feature-copy">
            <blockquote className="ux-quote">
              <p>{rich(m.heritage.poem)}</p>
            </blockquote>
            <ul className="s-chips" aria-label={m.heritage.label}>
              {varieties.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </div>
        <ol className="ux-numbered" data-rv-group>
          {m.heritage.facts.map((fact, i) => (
            <li key={fact} data-rv>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <p>{rich(fact)}</p>
            </li>
          ))}
        </ol>
      </Band>

      {/* 03 — from the grove to the shipment */}
      <Band id="parcours" n={3} tag={journey.eyebrow} title={journey.title}>
        <Tiles
          rail
          numbered
          items={journey.steps.map((s, i) => ({ title: s.step, kicker: s.fact, text: s.text, image: journeyImages[i] }))}
        />
      </Band>

      {/* 04 — single source */}
      <PhotoBand
        image={oliveBranchSea}
        n={4}
        tag={m.philosophy.eyebrow}
        title={m.philosophy.title}
        text={m.philosophy.sub}
        actions={[
          { href: href("/contact"), label: m.philosophy.primary },
          { href: href("/bulk-olive-oil"), label: m.philosophy.secondary },
        ]}
      />

      <SectionIndex path="/maison" n={5} />

      <Closing
        image={oliveTreeSunset}
        title={m.final.title}
        text={m.final.sub}
        actions={[
          { href: href("/contact"), label: t.common.requestQuote },
          { href: href("/contact#become-distributor"), label: t.common.categories.distributor },
        ]}
      />
    </UxPage>
  );
}
