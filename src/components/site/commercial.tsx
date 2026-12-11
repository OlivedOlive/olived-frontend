import Image from "next/image";
import catalogueCover from "@/assets/images/site/catalogue-cover.webp";
import { commercial } from "@/content/commercial";
import { fill } from "@/content/copy";

type CommercialCopy = {
  harvest: string;
  harvestInProgress: string;
  harvestComplete: string;
  available: string;
  nextShipment: string;
  onRequest: string;
  checkAvailability: string;
};

/**
 * The live harvest box under the home page's opening: season, harvest status, extra virgin
 * available and next shipment. Figures come from content/commercial.ts; until the team fills
 * them in, they read "Confirmed within 24 h".
 */
export function HarvestBox({ c, locale, availabilityHref }: { c: CommercialCopy; locale: string; availabilityHref: string }) {
  const h = commercial.harvest;
  const cells = [
    { label: fill(c.harvest, { season: h.season }), value: h.status === "complete" ? c.harvestComplete : c.harvestInProgress, live: h.status !== "complete" },
    { label: c.available, value: h.availableTonnes != null ? `${h.availableTonnes.toLocaleString(locale)} t` : c.onRequest },
    { label: c.nextShipment, value: h.nextShipment ?? c.onRequest },
  ];
  return (
    <section className="ux-harvest" aria-label={fill(c.harvest, { season: h.season })}>
      <div className="ux-wrap">
        <div className="ux-harvest-box">
          <dl>
            {cells.map((cell) => (
              <div key={cell.label}>
                <dt>{cell.label}</dt>
                <dd>
                  {cell.live && <span className="ux-harvest-pulse" aria-hidden="true" />}
                  {cell.value}
                </dd>
              </div>
            ))}
          </dl>
          <a href={availabilityHref} className="ux-button ux-button-primary">
            {c.checkAvailability} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export type DownloadItem = {
  title: string;
  text: string;
  href: string;
  /** "PDF · 9.4 MB"; a file is downloaded, otherwise the link asks for the document. */
  meta?: string;
  action: string;
};

/** A list of files to download, and of documents sent on request. */
export function Downloads({ items }: { items: DownloadItem[] }) {
  return (
    <ul className="ux-downloads">
      {items.map((item) => (
        <li key={item.title}>
          <span className="ux-downloads-icon" aria-hidden="true">
            {item.meta ? "PDF" : "↗"}
          </span>
          <div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </div>
          {item.meta && <span className="ux-downloads-meta">{item.meta}</span>}
          <a href={item.href} className={item.meta ? "ux-button ux-button-primary" : "ux-button ux-button-secondary"} {...(item.meta ? { download: "" } : {})}>
            {item.action} <span aria-hidden="true">{item.meta ? "↓" : "→"}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

type FileLink = { title: string; text: string; href: string; meta: string };
type RequestLink = { title: string; text: string; href: string };

/**
 * The home page's download centre: the catalogue as a cover, the specification sheets beside it,
 * and the documents sent on request underneath, so files and requests never look alike.
 */
export function DownloadCenter({
  catalogue,
  sheets,
  requests,
  labels,
}: {
  catalogue: FileLink;
  sheets: FileLink[];
  requests: RequestLink[];
  labels: { download: string; request: string; onRequest: string };
}) {
  const rows = [
    { ...catalogue, kind: "catalogue" as const },
    ...sheets.map((f) => ({ ...f, kind: "sheet" as const })),
  ];
  return (
    <div className="ux-dl">
      {rows.map((f) => (
        <a key={f.href} href={f.href} download className="ux-dl-row">
          {f.kind === "catalogue" ? (
            <span className="ux-dl-thumb" aria-hidden="true">
              <Image src={catalogueCover} alt="" sizes="88px" loading="eager" />
            </span>
          ) : (
            <span className="ux-dl-icon" aria-hidden="true">PDF</span>
          )}
          <span>
            <span className="ux-dl-title">{f.title}</span>
            <span className="ux-dl-text">{f.text}</span>
          </span>
          <span className="ux-dl-meta">{f.meta}</span>
          <span className="ux-dl-action">
            {labels.download} <span aria-hidden="true">↓</span>
          </span>
        </a>
      ))}
      {requests.map((r) => (
        <a key={r.title} href={r.href} className="ux-dl-row is-request">
          <span className="ux-dl-icon is-request" aria-hidden="true">DOC</span>
          <span>
            <span className="ux-dl-title">{r.title}</span>
            <span className="ux-dl-text">{r.text}</span>
          </span>
          <span className="ux-dl-meta">{labels.onRequest}</span>
          <span className="ux-dl-action">
            {labels.request} <span aria-hidden="true">→</span>
          </span>
        </a>
      ))}
    </div>
  );
}
