import type { Metadata } from "next";
import { Cards, Section, Table } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { ToolList } from "@/components/site/ToolList";
import { Button } from "@/components/site/ui";
import { buyerSegments } from "@/content/buyers";
import { coverOf } from "@/content/covers";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/solutions";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The three ways to buy, side by side, then what each kind of buyer asks for. */
export default async function SolutionsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const b = copy.business;
  const c = b.compare;
  const s = b.solutions;
  const names = [t.common.nav.bulk, "ORZETA", t.common.nav.privateLabel];

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={copy.routes.solutions.name}
      title={b.pages.solutionsTitle}
      lead={b.pages.solutionsLead}
      actions={{
        primary: { href: contactHref(href, {}), label: t.common.requestQuote },
        secondary: { href: contactHref(href, { interest: "sample" }), label: t.common.categories.sample },
      }}
      cta={{ title: copy.buyers.ctaTitle, text: copy.buyers.ctaText, primary: { href: contactHref(href, {}), label: t.common.requestQuote } }}
    >
      <Section id="compare" title={c.title}>
        <Table
          caption={c.title}
          head={["", ...names]}
          rows={[
            [c.who, s.bulk.who, s.orzeta.who, s.label.who],
            [t.bulk.formats.labels.capacity, s.bulk.points[1], s.orzeta.points[1], s.orzeta.points[1]],
            [c.brand, c.brandBulk, "ORZETA", c.brandLabel],
            [c.firstStep, c.stepBulk, c.stepOrzeta, c.stepLabel],
            [c.minimum, c.minimumValue, c.minimumValue, c.minimumValue],
            [
              "",
              <Button key="bulk" href={href("/bulk-olive-oil")} label={s.bulk.cta} variant="text" />,
              <Button key="orzeta" href={href("/packaged-products")} label={s.orzeta.cta} variant="text" />,
              <Button key="label" href={href("/private-label")} label={s.label.cta} variant="text" />,
            ],
          ]}
        />
      </Section>

      <Section id="buyers" tone="cream" eyebrow={copy.buyers.eyebrow} title={copy.buyers.title} lead={copy.buyers.lead}>
        <Cards
          columns={4}
          items={buyerSegments.map((x) => {
            const path = `/buyers/${x.slug}`;
            return { title: copy.routes[x.route].name, text: copy.routes[x.route].description, href: href(path), image: coverOf(path) };
          })}
        />
      </Section>

      {/* The calculators and guides: here, not on the home page or in the footer. */}
      <Section id="tools" title={copy.ui.menuTools}>
        <ToolList />
      </Section>
    </SubPage>
  );
}
