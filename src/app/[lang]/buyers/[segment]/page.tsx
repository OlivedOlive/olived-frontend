import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Faq } from "@/components/site/blocks";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { FactCards } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { SubPage } from "@/components/site/SubPage";
import { PageLinks } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { buyerSegmentBySlug, buyerSegments } from "@/content/buyers";
import { coverOf } from "@/content/covers";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";

/** The pages in the calm layout of the buyer tools, with no photo opening. */
const CALM = new Set<string>(["hotels", "cosmetics"]);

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
  const { t, copy, href, names } = ctx;
  const b = copy.buyers;
  const s = b[segment.key];
  const path = `/buyers/${segment.slug}`;
  const quote = contactHref(href, { interest: segment.interest, topic: s.title });
  const others = buyerSegments.filter((x) => x.slug !== segment.slug);

  const calm = CALM.has(segment.slug);
  const frame = {
    path,
    ctx,
    eyebrow: b.eyebrow,
    title: s.title,
    lead: s.lead,
    actions: { primary: { href: quote, label: t.common.requestQuote }, secondary: { href: "#faq", label: b.faqTitle } },
  };
  const end = { title: b.ctaTitle, text: b.ctaText, primary: { href: quote, label: t.common.requestQuote } };

  const sections = (
    <>
      <section id="needs" className="co-section co-fit" aria-labelledby="needs-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{copy.routes[segment.route].name}</Tag>
            <Heading id="needs-title">{b.needsTitle}</Heading>
          </div>
        </div>
        {calm ? <FactCards items={s.needs} numbered /> : <ol className="co-cards co-making co-three co-numbered">
          {s.needs.map((n, i) => (
            <li key={n.title}>
              <span className="co-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <h3>{n.title}</h3>
              <p className="co-text">{n.text}</p>
            </li>
          ))}
        </ol>}
      </section>

      <section id="next" className="co-section co-fit co-tinted" aria-labelledby="next-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{copy.routes[segment.route].name}</Tag>
            <Heading id="next-title">{b.offerTitle}</Heading>
          </div>
        </div>
        {calm ? <PageLinks ctx={ctx} pages={segment.next} /> : <ul className="co-cards co-making co-four">
          {segment.next.map((p) => {
            const { name, description } = routeName(routeAt(p)!, names);
            return (
              <li key={p}>
                <CompanyPhoto src={coverOf(p)} sizes="(max-width: 900px) 45vw, 24vw" />
                <h3>
                  <Link href={href(p)}>{name} <i aria-hidden="true">→</i></Link>
                </h3>
                <p className="co-text">{description}</p>
              </li>
            );
          })}
        </ul>}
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
    </>
  );

  return calm ? <InfoPage {...frame} end={end}>{sections}</InfoPage> : <SubPage {...frame} scene cta={end}>{sections}</SubPage>;
}
