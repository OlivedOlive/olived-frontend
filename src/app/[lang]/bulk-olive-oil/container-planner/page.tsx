import type { Metadata } from "next";
import { ContainerPlanner } from "@/components/site/ContainerPlanner";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Button, Heading, Tag } from "@/components/site/ui";
import { CONTAINER_SOURCE, CONTAINERS, palletPositions } from "@/content/buyer-tools";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/bulk-olive-oil/container-planner";
/** The SI unit symbol, the same in every language. */
const KG = "kg";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: how much olive oil fits in a container, then the three containers and tips. */
export default async function ContainerPlannerPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.containerPlanner;
  const quote = contactHref(href, { interest: "bulk", topic: fill(copy.contactTopics.quote, { product: c.title }) });
  const n = (v: number, digits = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(v);

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#planner", label: c.planTitle }} app>
      <section id="planner" className="co-section co-fit" aria-labelledby="planner-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="planner-title">{c.title}</Heading>
          </div>
        </div>
        <ContainerPlanner l={c} locale={locale} quoteHref={quote} />
      </section>

      <section id="containers" className="co-section co-fit co-tinted" aria-labelledby="containers-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.eyebrow}</Tag>
            <Heading id="containers-title">{c.factsTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{c.factsLead}</p>
            <Button href={CONTAINER_SOURCE} label={copy.ui.officialSource} variant="ghost" external />
          </div>
        </div>
        <ul className="tool-boxes">
          {CONTAINERS.map((box) => (
            <li key={box.id}>
              <strong dir="ltr">{box.name}</strong>
              <dl>
                <div>
                  <dt>{c.facts.floor}</dt>
                  <dd dir="ltr">{n(box.length, 2)} × {n(box.width, 2)} m</dd>
                </div>
                <div>
                  <dt>{c.facts.payload}</dt>
                  <dd dir="ltr">{`≈ ${n(box.payload)} ${KG}`}</dd>
                </div>
                <div>
                  <dt>{c.facts.eur}</dt>
                  <dd dir="ltr">{palletPositions(box.id, "eur")}</dd>
                </div>
                <div>
                  <dt>{c.facts.std}</dt>
                  <dd dir="ltr">{palletPositions(box.id, "std")}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section id="tips" className="co-section co-fit" aria-labelledby="tips-title">
        <div className="co-head">
          <div>
            <Tag n={3}>{c.eyebrow}</Tag>
            <Heading id="tips-title">{copy.guides.tipsTitle}</Heading>
          </div>
        </div>
        <ol className="co-checks co-tips">
          {c.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ol>
      </section>

      <NextPages ctx={ctx} n={4} tinted pages={["/bulk-olive-oil/calculator", "/bulk-olive-oil/formats", "/guides/incoterms-for-olive-oil"]} />
    </ToolPage>
  );
}
