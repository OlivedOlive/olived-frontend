import type { Metadata } from "next";
import orzetaPet from "@/assets/images/orzeta-pet.webp";
import orzetaTin from "@/assets/images/orzeta-tin.webp";
import { orzetaBottles } from "@/components/OrzetaBottles";
import { Cards, Section, Table } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { formatSize, packaging } from "@/content/catalog";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/private-label/packaging";
const STUDIO = "/studio";
const PHOTOS = [orzetaBottles.grove, orzetaPet, orzetaTin];

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function PrivateLabelPackagingPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const p = t.privateLabel;
  const c = copy.privateLabelPackaging;
  const quote = contactHref(href, { interest: "privateLabel", topic: fill(copy.contactTopics.quote, { product: `${p.hero.eyebrow} · ${c.title}` }) });
  const sizes = (list: readonly number[]) => list.map(formatSize).join(" · ");

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: quote, label: p.hero.quote }, secondary: { href: STUDIO, label: p.hero.studio } }}
      cta={{ title: p.cta.title, text: p.cta.text, primary: { href: STUDIO, label: p.cta.studio }, secondary: { href: quote, label: p.cta.quote } }}
    >
      <Section id="formats" eyebrow={p.formats.eyebrow} title={p.formats.title}>
        <Cards
          columns={3}
          items={p.formats.cards.map((card, i) => ({
            kicker: card.kicker,
            title: card.title,
            text: card.text,
            items: card.items,
            image: PHOTOS[i],
            imageAlt: "",
          }))}
        />
      </Section>

      <Section id="sizes" tone="cream" title={c.sizesLabel}>
        <Table
          caption={c.title}
          head={[p.formats.eyebrow, c.sizesLabel, copy.signature.casesLabel]}
          rows={packaging.flatMap((pack, i) =>
            pack.shapes.map((shape) => [
              pack.id === "glass" ? `${p.formats.cards[i]!.kicker} · ${shape.name}` : p.formats.cards[i]!.title,
              <span key="s" className="s-num" dir="ltr">{sizes(shape.sizes)}</span>,
              <span key="c" dir="ltr">{pack.cases}</span>,
            ]),
          )}
        />
      </Section>
    </SubPage>
  );
}
