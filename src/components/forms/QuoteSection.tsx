import type { ReactNode } from "react";
import { Closing } from "@/components/site/ui";
import { formatSize, grades, packaging, signatures } from "@/content/catalog";
import { categoryLabels } from "@/lib/categories";
import type { EnquirySource, Interest } from "@/lib/enquiry";
import { getPageContext } from "@/lib/page-context";
import { QuoteForm } from "./QuoteForm";

/**
 * The quote form on its dark panel, the same on the home page, the contact page and the bulk page.
 * Links from other pages open it with the enquiry type, grade, format and subject already chosen
 * (lib/page-context.ts contactHref).
 */
export async function QuoteSection({
  source,
  type,
  only,
  topic,
  id,
  n,
  tag,
  title,
  text,
  aside,
  as,
}: {
  source: EnquirySource;
  /** The enquiry type chosen when the form opens, where the page makes it obvious. */
  type?: Interest;
  /** The only kind of enquiry the form takes, without asking (the bulk page). */
  only?: Interest;
  /** The subject already written in the form, for a page that asks for one thing. */
  topic?: string;
  id: string;
  /** The number of the section, before its label. */
  n?: number;
  tag?: string;
  title?: string;
  text?: string;
  /** Under the text, beside the form: the ways to reach the team. */
  aside?: ReactNode;
  as?: "h1" | "h2";
}) {
  const { t, copy } = await getPageContext();
  const b = copy.business;
  const categories = categoryLabels(t);
  const orzeta = signatures.map((s) => ({ value: s.enquiry, label: t.packaged.collection[s.key].title }));
  const bulk = grades.map((g) => ({ value: g.enquiry, label: `${categories.bulk} · ${t.form.options[g.organic ? "Organic" : "Conventional"]}` }));

  // Every size each format comes in, whatever the bottle's shape.
  const sizes = Object.fromEntries(
    packaging.map((p) => [{ glass: "Glass", pet: "PET", tin: "Tin" }[p.id], [...new Set<number>(p.shapes.flatMap((s) => [...s.sizes]))].sort((x, y) => x - y).map(formatSize)]),
  );

  return (
    <Closing id={id} n={n} tag={tag} title={title ?? b.quote.title} text={text ?? b.quote.text} aside={aside} as={as}>
      <QuoteForm source={source} defaultType={type} only={only} defaultTopic={topic} t={t.form} q={copy.quote} b={b.form} categories={categories} response={t.common.response} products={orzeta} sizes={sizes} samples={[...bulk, ...orzeta]} />
    </Closing>
  );
}
