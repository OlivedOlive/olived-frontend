import type { Metadata } from "next";
import { ArrivalPlanner } from "@/components/site/ArrivalPlanner";
import { FactCards, InfoSection, Tips } from "@/components/site/FactBlocks";
import { Faq } from "@/components/site/blocks";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { fill } from "@/content/copy";
import { portDays, PORTS, type Range } from "@/content/ports";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/shipping-times";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** Buyer tool: when the oil arrives at the buyer's port, the last day to order, and the sea time to every port. */
export default async function ShippingTimesPage() {
  const ctx = await getPageContext();
  const { t, copy, href, locale } = ctx;
  const c = copy.topics.arrival;
  const names = new Intl.DisplayNames(locale, { type: "region" });
  const countries = Object.fromEntries(PORTS.map((p) => [p.country, names.of(p.country) ?? p.country]));
  const contact = (interest: "bulk" | "packaged" | "privateLabel") => contactHref(href, { interest, topic: c.name });
  const days = ([from, to]: Range) => fill(c.days, { from, to });
  return (
    <ToolPage ctx={ctx} path={PATH} block={c} anchor={{ href: "#planner", label: c.toolTitle }} app>
      <InfoSection id="planner" n={1} eyebrow={c.eyebrow} title={c.name}>
        <ArrivalPlanner
          l={c}
          order={copy.orderPlanner}
          locale={locale}
          countries={countries}
          contact={{ bulk: contact("bulk"), packaged: contact("packaged"), privateLabel: contact("privateLabel") }}
          quote={t.common.requestQuote}
        />
      </InfoSection>
      <InfoSection id="ports" n={2} eyebrow={c.eyebrow} title={c.tableTitle} lead={c.tableLead} tinted>
        <div className="cmp-scroll">
          <table className="price-table port-table">
            <thead><tr><th scope="col">{c.columns.port}</th><th scope="col">{c.columns.country}</th><th scope="col">{c.columns.sea}</th><th scope="col">{c.columns.cape}</th></tr></thead>
            <tbody>
              {PORTS.map((p) => (
                <tr key={p.id}>
                  <th scope="row"><bdi>{p.name}</bdi></th>
                  <td>{countries[p.country]}</td>
                  <td>{days(portDays(p, "suez"))}</td>
                  <td>{p.cape ? days(portDays(p, "cape")) : "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="calc-hint">{c.note}</p>
      </InfoSection>
      <InfoSection id="why" n={3} eyebrow={c.eyebrow} title={c.pointsTitle}>
        <FactCards items={c.points} />
      </InfoSection>
      <InfoSection id="tips" n={4} eyebrow={c.eyebrow} title={copy.guides.tipsTitle} tinted>
        <Tips items={c.tips} />
      </InfoSection>
      <InfoSection id="questions" n={5} eyebrow={c.eyebrow} title={copy.topics.questions}>
        <Faq items={c.faq} />
      </InfoSection>
      <NextPages ctx={ctx} n={6} pages={["/solutions/order-planner", "/solutions/landed-cost", "/my-olived"]} />
    </ToolPage>
  );
}
