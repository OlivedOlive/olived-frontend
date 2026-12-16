import Link from "next/link";
import { libraryHref } from "@/content/evidence";
import { getPageContext } from "@/lib/page-context";

/**
 * What an importer checks first, as a definition list: regions, formats, delivery terms, documents
 * and label rules. The label templates are not a list of countries OLIVED sells in, and say so.
 */
export async function ExportFacts() {
  const { copy, href } = await getPageContext();
  const e = copy.business.export;
  const rows = [
    { title: e.regions, text: e.regionsText },
    { title: e.formats, text: e.formatsText, link: { href: "/bulk-olive-oil/formats", label: copy.routes.bulkFormats.name } },
    { title: e.terms, text: e.termsText },
    { title: e.documents, text: copy.qualityDocuments.categories.export.text, link: { href: libraryHref("export"), label: copy.qualityDocuments.categories.export.name } },
    { title: e.labels, text: e.labelsText, link: { href: "/private-label/markets", label: copy.routes.privateLabelMarkets.name } },
  ];
  return (
    <dl className="export-facts">
      {rows.map((row) => (
        <div key={row.title}>
          <dt>{row.title}</dt>
          <dd>
            {row.text}
            {row.link && (
              <Link href={href(row.link.href)}>
                {row.link.label} <span aria-hidden="true">→</span>
              </Link>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
