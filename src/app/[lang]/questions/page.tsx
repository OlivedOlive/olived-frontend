import type { Metadata } from "next";
import Link from "next/link";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { listedPages } from "@/lib/site-pages";

const PATH = "/questions";
/** The page that goes further, for some answers: [group, question] → page. */
const MORE: Record<string, string> = {
  "0.2": "/sample-box",
  "0.4": "/private-label/logo-preview",
  "0.5": "/guides/incoterms-for-olive-oil",
  "1.0": "/guides/olive-oil-grades-compared",
  "1.4": "/quality/certificate-of-analysis",
  "1.5": "/guides/chemlali-chetoui-picual",
  "2.0": "/bulk-olive-oil/container-planner",
  "2.1": "/guides/olive-oil-hs-codes",
  "2.2": "/guides/import-documents",
  "2.5": "/global-export/import-duties",
  "3.0": "/private-label/label-checker",
  "3.4": "/private-label/logo-preview",
  "3.5": "/solutions/order-planner",
};

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Olive oil questions and answers, in four groups, with FAQPage structured data. */
export default async function QuestionsPage() {
  const ctx = await getPageContext();
  const listed = await listedPages();
  const { copy, href, names } = ctx;
  const c = copy.questions;

  return (
    <ToolPage
      ctx={ctx}
      path={PATH}
      block={c}
      anchor={{ href: "#group-1", label: c.groups[0]!.title }}
      structuredData={[
        {
          "@type": "FAQPage",
          mainEntity: c.groups.flatMap((g) => g.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } }))),
        },
      ]}
    >
      {c.groups.map((g, gi) => (
        <section key={g.title} id={`group-${gi + 1}`} className={`co-section co-fit${gi % 2 === 1 ? " co-tinted" : ""}`} aria-labelledby={`group-${gi + 1}-title`}>
          <div className="co-head">
            <div>
              <Tag n={gi + 1}>{c.eyebrow}</Tag>
              <Heading id={`group-${gi + 1}-title`}>{g.title}</Heading>
            </div>
          </div>
          <dl className="co-faq qa-list">
            {g.items.map((item, qi) => {
              const more = MORE[`${gi}.${qi}`];
              return (
                <div key={item.q}>
                  <dt>{item.q}</dt>
                  <dd>
                    {item.a}
                    {more && listed(more) && (
                      <Link className="qa-more" href={href(more)}>
                        {routeName(routeAt(more)!, names).name} <i aria-hidden="true">→</i>
                      </Link>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
      <NextPages ctx={ctx} n={5} tinted pages={["/glossary", "/guides", "/tunisian-olive-oil"]} />
    </ToolPage>
  );
}
