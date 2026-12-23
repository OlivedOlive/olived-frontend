import type { Metadata } from "next";
import Link from "next/link";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { SubPage } from "@/components/site/SubPage";
import { Heading, Tag } from "@/components/site/ui";
import { coverOf } from "@/content/covers";
import { guides } from "@/content/guides";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";

const PATH = "/guides";
/** The buyer tools: answers worked out from the buyer's own figures. */
const TOOLS = ["/quality/grade-checker", "/bulk-olive-oil/calculator", "/glossary"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The buyer guides, one photo card each, then the buyer tools. */
export default async function GuidesPage() {
  const ctx = await getPageContext();
  const { t, copy, href, names } = ctx;
  const g = copy.guides;

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={g.eyebrow}
      title={g.title}
      lead={g.lead}
      actions={{ primary: { href: "#list", label: g.allGuides }, secondary: { href: "#tools", label: copy.calculator.eyebrow } }}
      cta={{ title: copy.business.quote.title, text: copy.business.quote.text, primary: { href: href("/contact"), label: t.common.requestQuote } }}
    >
      <section id="list" className="co-section co-fit" aria-labelledby="list-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{g.eyebrow}</Tag>
            <Heading id="list-title">{g.allGuides}</Heading>
          </div>
          <p className="co-lead">{g.lead}</p>
        </div>
        <ol className="co-cards co-making co-four">
          {guides.map((x) => (
            <li key={x.slug}>
              <CompanyPhoto src={coverOf(`/guides/${x.slug}`)} sizes="(max-width: 900px) 45vw, 24vw" />
              <h3>
                <Link href={href(`/guides/${x.slug}`)}>{g.items[x.key].title} <i aria-hidden="true">→</i></Link>
              </h3>
              <p className="co-text">{g.items[x.key].lead}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="tools" className="co-section co-fit co-tinted" aria-labelledby="tools-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{copy.calculator.eyebrow}</Tag>
            <Heading id="tools-title">{copy.calculator.eyebrow}</Heading>
          </div>
        </div>
        <ul className="co-cards co-making co-three">
          {TOOLS.map((p) => {
            const r = routeName(routeAt(p)!, names);
            return (
              <li key={p}>
                <CompanyPhoto src={coverOf(p)} sizes="(max-width: 900px) 100vw, 32vw" />
                <h3>
                  <Link href={href(p)}>{r.name} <i aria-hidden="true">→</i></Link>
                </h3>
                <p className="co-text">{r.description}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </SubPage>
  );
}
