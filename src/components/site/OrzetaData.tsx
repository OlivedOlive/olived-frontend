import { commercial } from "@/content/commercial";
import { formatSize, packaging } from "@/content/catalog";
import { contactHref, getPageContext } from "@/lib/page-context";
import { Button } from "./ui";

/**
 * What a wholesale buyer needs to list ORZETA. The sizes and cartons are the catalogue's; product
 * codes, dimensions, pallets, shelf life and markets are not confirmed for publication yet, so each
 * says that it is available on request. Replace a line here once OLIVED management has confirmed it.
 * `packs` is off where the page already has the table of sizes.
 */
export async function OrzetaData({ packs = true }: { packs?: boolean }) {
  const { t, copy, href } = await getPageContext();
  const d = t.packaged.data;
  const cards = t.packaged.formats.cards;
  const compare = copy.business.compare;
  const onRequest = copy.qualityDocuments.states.request;
  const rows: [string, string[]][] = [
    ...(packs
      ? ([
          [d.sizes, packaging.flatMap((p, i) => p.shapes.map((s) => `${cards[i]!.kicker}${p.id === "glass" ? ` ${s.name}` : ""}: ${s.sizes.map(formatSize).join(" · ")}`))],
          [d.cartons, packaging.map((p, i) => `${cards[i]!.kicker}: ${p.cases}`)],
        ] satisfies [string, string[]][])
      : []),
    [compare.minimum, [compare.minimumValue]],
    ...[d.codes, d.dimensions, d.pallets, d.shelfLife, d.markets].map((label): [string, string[]] => [label, [onRequest]]),
  ];

  return (
    <div>
      <dl className="export-facts">
        {rows.map(([label, lines]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="orzeta-data">
              {lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <div className="ux-actions">
        <a href={commercial.catalogue.href} download className="ux-button ux-button-secondary">
          <span>
            {t.packaged.cta.catalogue} · PDF {commercial.catalogue.size}
          </span>
          <i aria-hidden="true">↓</i>
        </a>
        <Button href={contactHref(href, { interest: "general", topic: `ORZETA · ${d.title}` })} label={copy.ui.requestDocument} variant="text" />
      </div>
    </div>
  );
}
