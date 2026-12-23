import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Faq } from "@/components/site/blocks";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { FactCards } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { PageLinks } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { buyerSegmentBySlug, buyerSegments } from "@/content/buyers";
import { coverOf } from "@/content/covers";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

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
  const { t, copy, href } = ctx;
  const b = copy.buyers;
  const s = b[segment.key];
  const path = `/buyers/${segment.slug}`;
  const quote = contactHref(href, { interest: segment.interest, topic: s.title });
  const others = buyerSegments.filter((x) => x.slug !== segment.slug);

  return (
    <InfoPage
      path={path}
      ctx={ctx}
      eyebrow={b.eyebrow}
      title={s.title}
      lead={s.lead}
      actions={{ primary: { href: quote, label: t.common.requestQuote }, secondary: { href: "#faq", label: b.faqTitle } }}
      end={{ title: b.ctaTitle, text: b.ctaText, primary: { href: quote, label: t.common.requestQuote } }}
    >
      <section id="needs" className="co-section co-fit" aria-labelledby="needs-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{copy.routes[segment.route].name}</Tag>
            <Heading id="needs-title">{b.needsTitle}</Heading>
          </div>
        </div>
        {/* The ORZETA bottles on the shelf: the one buyer page with a photo. */}
        {segment.key === "retail" && <CompanyPhoto src={coverOf(path)} sizes="(max-width: 900px) 100vw, 80vw" className="info-photo" />}
        <FactCards items={s.needs} numbered />
      </section>

      <section id="next" className="co-section co-fit co-tinted" aria-labelledby="next-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{copy.routes[segment.route].name}</Tag>
            <Heading id="next-title">{b.offerTitle}</Heading>
          </div>
        </div>
        <PageLinks ctx={ctx} pages={segment.next} />
      </section>

      <section id="faq" className="co-section co-fit" aria-labelledby="faq-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{copy.routes[segment.route].name}</Tag>
            <Heading id="faq-title">{b.faqTitle}</Heading>
          </div>
        </div>
        <Faq items={s.faq} layout="grid" />
      </section>

      <section id="others" className="co-section co-fit co-tinted" aria-labelledby="others-title">
        <div className="co-head">
          <div>
            <Tag n={4}>{b.eyebrow}</Tag>
            <Heading id="others-title">{b.title}</Heading>
          </div>
        </div>
        <ul className="co-chips co-chip-links">
          {others.map((x) => (
            <li key={x.slug}>
              <Link href={href(`/buyers/${x.slug}`)}>
                {copy.routes[x.route].name} <i aria-hidden="true">→</i>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </InfoPage>
  );
}
