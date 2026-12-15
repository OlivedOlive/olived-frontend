import type { ReactNode } from "react";
import { Closing } from "@/components/site/ui";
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
  id,
  tag,
  title,
  text,
  aside,
  as,
}: {
  source: EnquirySource;
  /** The enquiry type chosen when the form opens, where the page makes it obvious. */
  type?: Interest;
  id: string;
  tag?: string;
  title?: string;
  text?: string;
  /** Under the text, beside the form: the ways to reach the team. */
  aside?: ReactNode;
  as?: "h1" | "h2";
}) {
  const { t, copy } = await getPageContext();
  const b = copy.business;
  const orzeta = (["sun", "grove", "organic"] as const).map((k) => ({
    // Product names are proper names; the English value is what the sales team receives.
    value: { sun: "ORZETA Sun", grove: "ORZETA Grove", organic: "ORZETA Organic" }[k],
    label: t.packaged.collection[k].title,
  }));
  const bulk = [
    { value: "Bulk, conventional EVOO", label: `${t.form.interests.bulk} · ${t.form.options.Conventional}` },
    { value: "Bulk, organic EVOO", label: `${t.form.interests.bulk} · ${t.form.options.Organic}` },
  ];

  return (
    <Closing id={id} tag={tag} title={title ?? b.quote.title} text={text ?? b.quote.text} aside={aside} as={as}>
      <QuoteForm source={source} defaultType={type} t={t.form} q={copy.quote} b={b.form} products={orzeta} samples={[...bulk, ...orzeta]} />
    </Closing>
  );
}
