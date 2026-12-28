import Image from "next/image";
import { fill } from "@/content/copy";
import { evidence, evidenceGroups, type Evidence } from "@/content/evidence";
import { contactHref, getPageContext, type PageContext } from "@/lib/page-context";

/**
 * Who vouches for OLIVED, by what each body does: a recognition, an official control, a
 * certification, an independent test and a registration are different things and are never shown as
 * one list of "certifications". Names are proper names, the same in every language.
 *
 * `detail` adds, under each body, the state of its document, what is confirmed about it and how to
 * get it; the overviews stay a summary. `compact` (home page): the logo, the name and the kind of proof only.
 */
export async function ProofTable({ detail = false, compact = false }: { detail?: boolean; compact?: boolean }) {
  const ctx = await getPageContext();
  const { copy } = ctx;
  const { kinds, note } = copy.business.quality;

  if (compact) {
    return (
      <ul className="proof-line">
        {evidenceGroups.flatMap((group) =>
          evidence
            .filter((e) => e.group === group)
            .map((e) => (
              <li key={e.id}>
                <span className="proof-card-logo" aria-hidden="true">{e.seal ? <Image src={e.seal} alt="" sizes="64px" /> : e.name}</span>
                <span>
                  <strong>{e.name}</strong>
                  <span className="proof-line-kind">{kinds[group]}</span>
                </span>
              </li>
            )),
        )}
      </ul>
    );
  }

  // The summary: one card per body, its kind of proof above its name.
  if (!detail) {
    return (
      <div className="proof">
        <ul className="proof-cards">
          {evidenceGroups.flatMap((group) =>
            evidence
              .filter((e) => e.group === group)
              .map((e) => (
                <li key={e.id}>
                  <span className="proof-card-logo" aria-hidden="true">{e.seal ? <Image src={e.seal} alt="" sizes="64px" /> : e.name}</span>
                  <span className="proof-card-kind">{kinds[group]}</span>
                  <strong>{e.name}</strong>
                  <span className="proof-card-text">{textOf(e, copy)}</span>
                </li>
              )),
          )}
        </ul>
        <p className="s-note">{note}</p>
      </div>
    );
  }

  return (
    <div className="proof">
      <dl>
        {evidenceGroups.map((group) => (
          <div key={group} className="proof-row">
            <dt>{kinds[group]}</dt>
            {evidence
              .filter((e) => e.group === group)
              .map((e) => (
                <dd key={e.id}>
                  <span className="proof-logo">{e.logo && <Image src={e.logo} alt="" sizes="80px" />}</span>
                  <span>
                    <strong>{e.name}</strong>
                    <span>{textOf(e, copy)}</span>
                    {detail && <Record e={e} ctx={ctx} />}
                  </span>
                </dd>
              ))}
          </div>
        ))}
      </dl>
      <p className="s-note">
        {note}
        {detail && ` ${copy.qualityDocuments.statesNote}`}
      </p>
    </div>
  );
}

function textOf(e: Evidence, copy: PageContext["copy"]): string {
  const { items, labs } = copy.qualityCertifications;
  return e.id in items ? items[e.id as keyof typeof items] : labs[e.id as keyof typeof labs];
}

/** The document's state and its confirmed details; what is not confirmed is said to be on request. */
function Record({ e, ctx: { copy, href, locale } }: { e: Evidence; ctx: PageContext }) {
  const { fields, states } = copy.qualityDocuments;
  const r = e.record;
  const date = (iso: string | null) => iso && new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
  const rows = [
    [fields.entity, r.entity],
    [fields.facility, r.facility],
    [fields.reference, r.reference],
    [fields.issued, date(r.issued)],
    [fields.expires, date(r.expires)],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  const request = contactHref(href, { interest: "general", topic: fill(copy.contactTopics.document, { document: e.name }) });

  return (
    <span className="proof-record">
      <span className="doc-state" data-state={e.status}>
        {states[e.status]}
      </span>
      {rows.length > 0 ? rows.map(([label, value]) => <span key={label}>{`${label}: ${value}`}</span>) : <span>{`${fields.pending}: ${states.request}`}</span>}
      <span className="proof-links">
        {r.file && e.status === "download" ? (
          <a href={r.file} download>
            {copy.commercial.download} <span aria-hidden="true">↓</span>
          </a>
        ) : (
          <a href={request} aria-label={`${copy.ui.requestDocument}: ${e.name}`}>
            {copy.ui.requestDocument} <span aria-hidden="true">→</span>
          </a>
        )}
        {(r.verifyUrl ?? e.url) && (
          <a href={(r.verifyUrl ?? e.url)!} target="_blank" rel="noopener" aria-label={`${r.verifyUrl ? fields.verify : copy.ui.officialSource}: ${e.name} (${copy.ui.newTab})`}>
            {r.verifyUrl ? fields.verify : copy.ui.officialSource} <span aria-hidden="true">↗</span>
          </a>
        )}
      </span>
    </span>
  );
}
