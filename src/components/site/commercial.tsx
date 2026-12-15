import Image from "next/image";
import catalogueCover from "@/assets/images/site/catalogue-cover.webp";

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
 * The download centre of the trust centre page: the catalogue as a cover, the specification sheets beside it,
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
