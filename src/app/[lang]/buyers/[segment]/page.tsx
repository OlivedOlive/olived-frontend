import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Cards, Section } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { buyerSegmentBySlug, buyerSegments } from "@/content/buyers";
import { coverOf } from "@/content/covers";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";

export function generateStaticParams() {
  return buyerSegments.map((s) => ({ segment: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/buyers/[segment]">): Promise<Metadata> {
  const { segment } = await params;
  return buyerSegmentBySlug(segment) ? sectionPageMetadata(`/buyers/${segment}`) : {};
}

/** Every valid page is prerendered; an unknown one answers a real 404. */
export const instant = false;

/** One kind of buyer: what they ask of a supplier, and the pages that answer it. */
export default async function BuyerSegmentPage({ params }: PageProps<"/[lang]/buyers/[segment]">) {
  const { segment: slug } = await params;
  const segment = buyerSegmentBySlug(slug);
  if (!segment) notFound();

  const ctx = await getPageContext();
  const { copy, href, names } = ctx;
  const b = copy.buyers;
  const s = b[segment.key];
  const path = `/buyers/${segment.slug}`;
  const quote = contactHref(href, { interest: segment.interest, topic: s.title });
  const others = buyerSegments.filter((x) => x.slug !== segment.slug);

  return (
    <SubPage
      path={path}
      ctx={ctx}
      eyebrow={b.eyebrow}
      title={s.title}
      lead={s.lead}
      cta={{ title: b.ctaTitle, text: b.ctaText, primary: { href: quote, label: copy.ui.requestQuote } }}
    >
      <Section id="needs" title={b.needsTitle}>
        <Cards numbered items={s.needs.map((n) => ({ title: n.title, text: n.text }))} />
      </Section>

      <Section id="next" tone="cream" title={b.offerTitle}>
        <Cards
          columns={4}
          items={segment.next.map((p) => {
            const route = routeAt(p)!;
            const { name, description } = routeName(route, names);
            return { title: name, text: description, href: href(p), image: coverOf(p) };
          })}
        />
      </Section>

      <Section id="others" title={copy.routes.buyers.name}>
        <Cards
          columns={4}
          items={others.map((x) => ({ title: copy.routes[x.route].name, text: copy.routes[x.route].description, href: href(`/buyers/${x.slug}`) }))}
        />
      </Section>
    </SubPage>
  );
}
