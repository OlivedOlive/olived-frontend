import type { Metadata } from "next";
import { OrderPlanner } from "@/components/site/OrderPlanner";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { HARVEST_MONTHS } from "@/content/buyer-tools";
import { fill } from "@/content/copy";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions/order-planner";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: the order steps counted back from the arrival date, then the olive season. */
export default async function OrderPlannerPage() {
  const ctx = await getPageContext();
  const { copy, href, locale } = ctx;
  const c = copy.orderPlanner;
  const quote = contactHref(href, { topic: fill(copy.contactTopics.quote, { product: c.title }) });
  const month = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
  const months = Array.from({ length: 12 }, (_, i) => ({ n: i + 1, name: month.format(new Date(Date.UTC(2026, i, 1))) }));

  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#planner", label: c.planTitle }} app>
      <section id="planner" className="co-section co-fit" aria-labelledby="planner-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{c.eyebrow}</Tag>
            <Heading id="planner-title">{c.title}</Heading>
          </div>
        </div>
        <OrderPlanner l={c} locale={locale} quoteHref={quote} />
      </section>

      <section id="season" className="co-section co-fit co-tinted" aria-labelledby="season-title">
        <div className="co-head">
          <div>
            <Tag n={2}>{c.eyebrow}</Tag>
            <Heading id="season-title">{c.seasonTitle}</Heading>
          </div>
          <div className="co-head-side">
            <p className="co-lead">{c.seasonLead}</p>
          </div>
        </div>
        <ol className="tool-season">
          {months.map((m) => {
            const harvest = (HARVEST_MONTHS as readonly number[]).includes(m.n);
            return (
              <li key={m.n} data-harvest={harvest}>
                <span>{m.name}</span>
                <small>{harvest ? c.season.harvest : c.season.stored}</small>
              </li>
            );
          })}
        </ol>
      </section>

      <NextPages ctx={ctx} n={3} pages={["/global-export/shipping-times", "/sample-box", "/bulk-olive-oil/how-to-buy", "/harvest-report"]} />
    </ToolPage>
  );
}
