import type { Metadata } from "next";
import { GradeChecker } from "@/components/site/GradeChecker";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import { fill } from "@/content/copy";
import { IOC_STANDARD } from "@/content/ioc-limits";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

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
  const { copy, href } = ctx;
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
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#checker", label: c.checkTitle }} app>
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

      <NextPages ctx={ctx} n={3} pages={NEXT} />
    </ToolPage>
  );
}
