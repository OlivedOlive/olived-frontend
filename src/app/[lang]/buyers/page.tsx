import type { Metadata } from "next";
import { Cards, Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { buyerSegments } from "@/content/buyers";
import { coverOf } from "@/content/covers";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/buyers";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Who we serve: one tile per kind of buyer, each leading to its own page. */
export default async function BuyersPage() {
  const ctx = await getPageContext();
  const { copy, href } = ctx;
  const b = copy.buyers;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={b.eyebrow}
      title={b.title}
      lead={b.lead}
      cta={{ title: b.ctaTitle, text: b.ctaText, primary: { href: contactHref(href, {}), label: copy.ui.requestQuote } }}
    >
      <Section id="segments">
        <Cards
          items={buyerSegments.map((s) => {
            const path = `${PATH}/${s.slug}`;
            return { title: copy.routes[s.route].name, text: copy.routes[s.route].description, href: href(path), image: coverOf(path) };
          })}
        />
      </Section>
    </SubPage>
  );
}
