import type { Metadata } from "next";
import Link from "next/link";
import { CompanyPhoto } from "@/components/site/CompanyPhoto";
import { GradeChecker } from "@/components/site/GradeChecker";
import { SubPage } from "@/components/site/SubPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import { fill } from "@/content/copy";
import { coverOf } from "@/content/covers";
import { IOC_STANDARD } from "@/content/ioc-limits";
import { localizeHref } from "@/i18n/config";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import { routeAt } from "@/lib/routes";
import { site } from "@/lib/site";

const PATH = "/quality/grade-checker";
const GRADES = ["extraVirgin", "virgin", "ordinary", "lampante"] as const;
/** The free acidity of each grade (IOC trade standard, 2.1.1), shown on its card. */
const ACIDITY = ["≤ 0.80 %", "≤ 2.0 %", "≤ 3.3 %", "> 3.3 %"] as const;
const NEXT = ["/guides/olive-oil-analysis", "/quality/laboratory", "/sample-box"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/**
 * Buyer tool: the values of a certificate of analysis checked against the IOC trade standard,
 * then the four grades explained, then the pages to go on to.
 */
export default async function GradeCheckerPage() {
  const ctx = await getPageContext();
  const { t, copy, href, names, locale } = ctx;
  const c = copy.gradeChecker;
  const lab = copy.qualityLaboratory.limits;
  const quote = contactHref(href, { interest: "bulk", topic: fill(copy.contactTopics.quote, { product: c.title }) });
  const names8 = {
    acidity: lab.acidity.name,
    peroxide: lab.peroxide.name,
    k232: lab.k232.name,
    k268: lab.k268.name,
    deltaK: lab.deltaK.name,
    ethylEsters: lab.ethylEsters.name,
    defects: lab.defects.name,
    fruity: lab.fruity.name,
  };

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      scene
      eyebrow={c.eyebrow}
      title={c.title}
      lead={c.lead}
      actions={{ primary: { href: "#checker", label: c.checkTitle }, secondary: { href: "#grades", label: c.gradesTitle } }}
      cta={{ title: t.bulk.cta.title, text: t.bulk.cta.text, primary: { href: quote, label: t.common.requestQuote } }}
      structuredData={[
        {
          "@type": "WebApplication",
          name: c.title,
          description: c.lead,
          url: `${site.url}${localizeHref(locale, PATH)}`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          isAccessibleForFree: true,
          inLanguage: locale,
          publisher: { "@id": `${site.url}/#organization` },
        },
      ]}
    >
      <section id="checker" className="co-section co-fit" aria-labelledby="checker-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="checker-title">{c.checkTitle}</Heading>
          </div>
        </div>
        <GradeChecker
          l={{ ...c, grades: c.grades, verdicts: c.verdicts }}
          names={names8}
          quoteHref={quote}
        />
      </section>

      <section id="grades" className="co-section co-fit co-tinted" aria-labelledby="grades-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{IOC_STANDARD.name}</Tag>
            <Heading id="grades-title">{c.gradesTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{c.gradesLead}</p>
            <Button href={IOC_STANDARD.url} label={c.source} variant="ghost" external />
          </div>
        </div>
        <ol className="co-cards co-making co-four grade-cards">
          {GRADES.map((g, i) => (
            <li key={g} data-grade={g}>
              <span className="grade-acidity">
                <small>{lab.acidity.name}</small>
                <bdi dir="ltr">{ACIDITY[i]}</bdi>
              </span>
              <h3>{c.grades[g]}</h3>
              <p className="co-text">{c.gradeTexts[g]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="next" className="co-section co-fit" aria-labelledby="next-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{c.eyebrow}</Tag>
            <Heading id="next-title">{copy.guides.nextTitle}</Heading>
          </div>
        </div>
        <ul className="co-cards co-making co-three">
          {NEXT.map((p) => {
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
