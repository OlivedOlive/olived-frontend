import type { Metadata } from "next";
import { Cards, Section, Ticks } from "@/components/site/blocks";
import { SubPage } from "@/components/site/SubPage";
import { contactHref, getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/packaged-products/distributors";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default async function DistributorsPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const d = t.contact.distributor;
  const apply = contactHref(href, { interest: "distributor" });

  return (
    <SubPage
      path={PATH}
      ctx={ctx}
      eyebrow={d.eyebrow}
      title={d.title}
      lead={d.text}
      actions={{
        primary: { href: apply, label: t.common.categories.distributor },
        // Buying the range without a territory is a different request.
        secondary: { href: contactHref(href, { interest: "packaged" }), label: t.packaged.cta.primary },
      }}
      cta={{ title: t.home.solutions.distributorQuestion, text: d.text, primary: { href: apply, label: t.common.categories.distributor } }}
    >
      <Section id="benefits" title={copy.routes.packagedDistributors.name}>
        <Cards columns={3} items={d.benefits.map((b) => ({ title: b.title, text: b.text }))} />
      </Section>

      <Section id="range" tone="cream" eyebrow={t.packaged.editorial.eyebrow} title={t.packaged.editorial.title} lead={t.packaged.editorial.text}>
        <Ticks items={t.packaged.editorial.notes.map((n) => `${n.title}: ${n.text}`)} />
      </Section>
    </SubPage>
  );
}
