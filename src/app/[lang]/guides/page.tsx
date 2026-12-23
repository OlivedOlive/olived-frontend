import type { Metadata } from "next";
import { InfoSection } from "@/components/site/FactBlocks";
import { InfoPage } from "@/components/site/InfoPage";
import { LinkList, PageLinks } from "@/components/site/ToolPage";
import { guides } from "@/content/guides";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";

const PATH = "/guides";
/** The buyer tools: answers worked out from the buyer's own figures. */
const TOOLS = ["/quality/grade-checker", "/bulk-olive-oil/calculator", "/glossary"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The buyer guides, one line each, then the buyer tools. */
export default async function GuidesPage() {
  const ctx = await getPageContext();
  const { t, copy, href } = ctx;
  const g = copy.guides;

  return (
    <InfoPage
      path={PATH}
      ctx={ctx}
      eyebrow={g.eyebrow}
      title={g.title}
      lead={g.lead}
      actions={{ primary: { href: "#list", label: g.allGuides }, secondary: { href: "#tools", label: copy.calculator.eyebrow } }}
      end={{ title: copy.business.quote.title, text: copy.business.quote.text, primary: { href: href("/contact"), label: t.common.requestQuote } }}
    >
      <InfoSection id="list" n={1} eyebrow={g.eyebrow} title={g.allGuides}>
        <LinkList items={guides.map((x) => ({ title: g.items[x.key].title, text: g.items[x.key].lead, href: href(`/guides/${x.slug}`) }))} />
      </InfoSection>

      <InfoSection id="tools" n={2} eyebrow={g.eyebrow} title={copy.calculator.eyebrow}>
        <PageLinks ctx={ctx} pages={TOOLS} />
      </InfoSection>
    </InfoPage>
  );
}
