"use client";

import { useId, useState } from "react";
import { CERTIFICATE_LINES, CERTIFICATE_PARTS, type CertificateLine } from "@/content/buyer-tools";
import type { SiteCopy } from "@/content/copy";

type Part = (typeof CERTIFICATE_PARTS)[number];
type Pick = { kind: "line"; key: CertificateLine } | { kind: "part"; key: Part } | null;

/**
 * An example certificate of analysis: every line is a button, and the panel beside it explains what
 * the line measures and the extra virgin limit. The values are examples, marked as such.
 */
export function CertificateReader({ l, names, gradeCheckerHref }: {
  l: SiteCopy["certificate"];
  names: Record<CertificateLine, string>;
  gradeCheckerHref: string;
}) {
  const id = useId();
  const [pick, setPick] = useState<Pick>({ kind: "line", key: "acidity" });
  const top = CERTIFICATE_PARTS.slice(0, 4);
  const line = pick?.kind === "line" ? CERTIFICATE_LINES.find((x) => x.key === pick.key)! : null;

  return (
    <div className="cert">
      <div className="cert-paper" role="group" aria-labelledby={`${id}-title`}>
        <p className="cert-title" id={`${id}-title`}>{l.exampleTitle}</p>
        <p className="cert-example">{l.example}</p>
        <dl className="cert-parts">
          {top.map((p) => (
            <div key={p}>
              <dt>{l.parts[p]}</dt>
              <dd>
                <button type="button" aria-pressed={pick?.kind === "part" && pick.key === p} onClick={() => setPick({ kind: "part", key: p })}>
                  {l.partValues[p]}
                </button>
              </dd>
            </div>
          ))}
        </dl>
        <table className="cert-table">
          <thead>
            <tr>
              <th scope="col">{l.head.parameter}</th>
              <th scope="col">{l.head.result}</th>
              <th scope="col">{l.head.limit}</th>
            </tr>
          </thead>
          <tbody>
            {CERTIFICATE_LINES.map((x) => (
              <tr key={x.key} data-active={pick?.kind === "line" && pick.key === x.key}>
                <th scope="row">
                  <button type="button" aria-pressed={pick?.kind === "line" && pick.key === x.key} aria-controls={`${id}-panel`} onClick={() => setPick({ kind: "line", key: x.key })}>
                    {names[x.key]}
                  </button>
                </th>
                <td dir="ltr">{x.example}{x.unit && <small> {x.unit}</small>}</td>
                <td dir="ltr">{x.limit}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="cert-verdict">
          <span>{l.parts.verdict}</span>
          <button type="button" aria-pressed={pick?.kind === "part" && pick.key === "verdict"} onClick={() => setPick({ kind: "part", key: "verdict" })}>
            {l.partValues.verdict}
          </button>
        </p>
      </div>

      <aside className="cert-panel" id={`${id}-panel`} aria-live="polite">
        {!pick ? (
          <p>{l.pick}</p>
        ) : pick.kind === "line" && line ? (
          <>
            <h3>{names[line.key]}</h3>
            <p className="cert-limit" dir="ltr">{line.limit}{line.unit && ` ${line.unit}`}</p>
            <p>{l.texts[line.key]}</p>
          </>
        ) : pick.kind === "part" ? (
          <>
            <h3>{l.parts[pick.key]}</h3>
            <p>{l.partTexts[pick.key]}</p>
          </>
        ) : null}
        <a className="ux-button ux-button-secondary" href={gradeCheckerHref}>
          <span>{l.check}</span>
          <i aria-hidden="true">→</i>
        </a>
      </aside>
    </div>
  );
}
