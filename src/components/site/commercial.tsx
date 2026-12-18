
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

type RequestLink = { title: string; text: string; href: string };

/**
 * The download centre of the trust centre page: the documents sent on request (the
 * catalogue, the one file to download, is on the certifications page).
 */
export function DownloadCenter({
  requests,
  labels,
}: {
  requests: RequestLink[];
  labels: { download: string; request: string; onRequest: string };
}) {
  return (
    <div className="ux-dl">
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
