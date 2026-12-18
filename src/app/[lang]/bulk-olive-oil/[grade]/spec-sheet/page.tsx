import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import logoBlack from "@/assets/images/logo-olived-black.png";
import { certifications, EVOO_LIMITS, grades } from "@/content/catalog";
import { contactHref, getPageContext } from "@/lib/page-context";
import { addressLine, site } from "@/lib/site";

export function generateStaticParams() {
  return grades.map((g) => ({ grade: g.slug }));
}

export const metadata: Metadata = { robots: { index: false, follow: true } };
export const instant = false;

/**
 * The specification sheet of a bulk grade, laid out as one A4 page. `npm run spec-sheets` prints
 * it to documents/spec-sheets/{language}-{grade}.pdf, the file the sales team sends on request.
 */
export default async function SpecSheetPage({ params }: PageProps<"/[lang]/bulk-olive-oil/[grade]/spec-sheet">) {
  const { grade: slug } = await params;
  const grade = grades.find((g) => g.slug === slug);
  if (!grade) notFound();

  const { t, copy, href } = await getPageContext();
  const g = t.bulk[grade.key];
  const c = copy.bulkGrade;
  const lab = copy.qualityLaboratory;
  const certs = certifications.filter((x) => (grade.certifications as readonly string[]).includes(x.id));

  return (
    <article className="spec-sheet">
      <header className="spec-sheet-head">
        <Image src={logoBlack} alt={site.name} className="spec-sheet-logo" />
        <div>
          <p className="spec-sheet-eyebrow">{copy.qualityDocuments.items.specSheet.name}</p>
          <h1>{g.title}</h1>
          <p className="spec-sheet-lead">{g.text}</p>
        </div>
      </header>

      <dl className="spec-sheet-facts">
        {[
          [c.facts.origin, c.facts.originValue],
          [c.facts.varieties, c.facts.varietiesValue],
          [c.facts.extraction, c.facts.extractionValue],
          [c.certificationsTitle, certs.map((x) => x.name).join(" · ")],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <h2>{lab.tableTitle}</h2>
      <table className="spec-sheet-table">
        <thead>
          <tr>
            <th scope="col">{lab.columns.parameter}</th>
            <th scope="col">{lab.columns.limit}</th>
            <th scope="col">{lab.columns.meaning}</th>
          </tr>
        </thead>
        <tbody>
          {EVOO_LIMITS.map((l) => (
            <tr key={l.key}>
              <th scope="row">{lab.limits[l.key].name}</th>
              <td dir="ltr">
                {l.limit}
                {l.unit && ` ${l.unit}`}
              </td>
              <td>{lab.limits[l.key].meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="spec-sheet-note">{lab.tableNote}</p>
      <p className="spec-sheet-note">{g.footnote}</p>

      <footer className="spec-sheet-foot">
        <span>{site.name} · {addressLine}</span>
        <span dir="ltr">{site.phoneDisplay} · {site.email} · {site.url.replace(/^https?:\/\//, "")}</span>
      </footer>

      <p className="spec-sheet-screen-only">
        <a href={contactHref(href, { interest: "general", topic: `${copy.qualityDocuments.items.specSheet.name}: ${g.title}` })} className="ux-button ux-button-primary">
          {copy.ui.requestDocument} <span aria-hidden="true">→</span>
        </a>
      </p>
    </article>
  );
}
