import Image from "next/image";
import logoBlack from "@/assets/images/logo-olived-black.png";
import { formatSize, packaging, signatures } from "@/content/catalog";
import type { PageContext } from "@/lib/page-context";
import { addressLine, site } from "@/lib/site";

/** The ORZETA range on one A4 page, for distributors and shops. `npm run sales-kit` prints it from /packaged-products/sales-kit/sheet. */
export function ProductSheet({ ctx: { t, copy } }: { ctx: PageContext }) {
  const p = t.packaged;
  const cards = p.formats.cards;
  return (
    <article className="spec-sheet product-sheet">
      <header className="spec-sheet-head">
        <Image src={logoBlack} alt={site.name} className="spec-sheet-logo" />
        <div>
          <p className="spec-sheet-eyebrow">{p.hero.kicker}</p>
          <p className="product-sheet-title">ORZETA</p>
          <p className="spec-sheet-lead">{p.editorial.text}</p>
        </div>
      </header>

      <ul className="product-sheet-oils">
        {signatures.map((s, i) => {
          const row = t.home.landing.range.rows[i]!;
          return (
            <li key={s.key}>
              <Image src={s.image} alt="" sizes="160px" loading="eager" />
              <strong>{row.name}</strong>
              <em>{row.use}</em>
              <p>{row.text}</p>
            </li>
          );
        })}
      </ul>

      <table className="spec-sheet-table">
        <thead>
          <tr>
            <td />
            <th scope="col">{copy.privateLabelPackaging.sizesLabel}</th>
            <th scope="col">{copy.signature.casesLabel}</th>
          </tr>
        </thead>
        <tbody>
          {packaging.flatMap((pack, i) =>
            pack.shapes.map((shape) => (
              <tr key={shape.name}>
                <th scope="row">{pack.id === "glass" ? `${cards[i]!.kicker} · ${shape.name}` : cards[i]!.title}</th>
                <td><bdi>{shape.sizes.map(formatSize).join(" · ")}</bdi></td>
                <td><bdi>{pack.cases}</bdi></td>
              </tr>
            )),
          )}
        </tbody>
      </table>

      <dl className="spec-sheet-facts">
        {p.editorial.notes.map((n) => (
          <div key={n.title}><dt>{n.title}</dt><dd>{n.text}</dd></div>
        ))}
      </dl>

      <footer className="spec-sheet-foot">
        <span>{site.name} · {addressLine}</span>
        <span dir="ltr">{site.phoneDisplay} · {site.email} · {site.url.replace(/^https?:\/\//, "")}</span>
      </footer>
    </article>
  );
}
