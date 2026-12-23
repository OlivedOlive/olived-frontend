import type { Metadata } from "next";
import { NextPages, ToolPage } from "@/components/site/ToolPage";
import { Heading, Tag } from "@/components/site/ui";
import { fill } from "@/content/copy";
import { localizeHref } from "@/i18n/config";
import { glossaryLetter, glossaryLettered } from "@/lib/glossary";
import { getPageContext, sectionPageMetadata } from "@/lib/page-context";
import { site } from "@/lib/site";

const PATH = "/glossary";
const NEXT = ["/quality/grade-checker", "/guides/olive-oil-analysis", "/guides"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

/** The words of the olive oil trade, in the visitor's alphabetical order, as a set of defined terms for search engines. */
export default async function GlossaryPage() {
  const ctx = await getPageContext();
  const { copy, locale } = ctx;
  const g = copy.glossary;
  const url = `${site.url}${localizeHref(locale, PATH)}`;
  const terms = [...g.terms].sort((a, b) => a.term.localeCompare(b.term, locale));
  // Alphabets get letter groups and an A–Z bar; Arabic, Japanese, Korean and Chinese keep one list.
  const lettered = glossaryLettered(locale);
  const groups: { letter: string; items: typeof terms }[] = [];
  for (const x of terms) {
    const letter = glossaryLetter(x.term, locale);
    const last = groups.at(-1);
    if (last && last.letter === letter) last.items.push(x);
    else groups.push({ letter, items: [x] });
  }

  return (
    <ToolPage
      ctx={ctx}
      path={PATH}
      block={g}
      anchor={{ href: "#terms", label: fill(g.listTitle, { count: String(terms.length) }) }}
      structuredData={[
        {
          "@type": "DefinedTermSet",
          "@id": `${url}#terms`,
          name: g.title,
          description: g.lead,
          inLanguage: locale,
          hasDefinedTerm: terms.map((x) => ({ "@type": "DefinedTerm", name: x.term, description: x.text, inDefinedTermSet: `${url}#terms` })),
        },
      ]}
    >
      <section id="terms" className="co-section co-fit" aria-labelledby="terms-title">
        <div className="co-head">
          <div>
            <Tag n={1}>{g.eyebrow}</Tag>
            <Heading id="terms-title">{fill(g.listTitle, { count: String(terms.length) })}</Heading>
          </div>
        </div>
        {lettered && (
          <nav className="gloss-az" aria-label={g.title}>
            {groups.map((x) => (
              <a key={x.letter} href={`#letter-${x.letter}`}>
                {x.letter}
              </a>
            ))}
          </nav>
        )}
        <div className="gloss-groups">
          {groups.map((group) => (
            <div className="gloss-group" key={group.letter || "all"} id={lettered ? `letter-${group.letter}` : undefined}>
              {lettered && (
                <span className="gloss-letter" aria-hidden="true">
                  {group.letter}
                </span>
              )}
              <dl className="co-faq co-glossary">
                {group.items.map((x) => (
                  <div key={x.term}>
                    <dt dir="auto">{x.term}</dt>
                    <dd>{x.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      <NextPages ctx={ctx} n={2} pages={NEXT} />
    </ToolPage>
  );
}
