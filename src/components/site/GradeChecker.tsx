"use client";

import { useId, useState } from "react";
import { CHECK_KEYS, GRADE_LIMITS, gradeOf, type CheckGrade, type CheckKey } from "@/content/ioc-limits";

/** The grades from best to worst, as the ladder over the result shows them. */
const LADDER: readonly CheckGrade[] = ["extraVirgin", "virgin", "ordinary", "lampante"];

export type GradeCheckerLabels = {
  inputsTitle: string;
  inputsHint: string;
  resultTitle: string;
  empty: string;
  yours: string;
  parameter: string;
  grades: Record<CheckGrade, string>;
  verdicts: Record<CheckGrade, string>;
  note: string;
  reset: string;
  quote: string;
};

/**
 * Olive oil grade checker: the buyer types the values of a certificate of analysis and sees which
 * IOC grade they fit, value by value. An indication only; the note says so under the result.
 */
export function GradeChecker({ l, names, quoteHref }: { l: GradeCheckerLabels; names: Record<CheckKey, string>; quoteHref: string }) {
  const id = useId();
  const [raw, setRaw] = useState<Partial<Record<CheckKey, string>>>({});

  const values: Partial<Record<CheckKey, number>> = {};
  for (const { key } of CHECK_KEYS) {
    const text = raw[key]?.trim().replace(",", ".");
    const v = text ? Number(text) : NaN;
    if (text && Number.isFinite(v) && v >= 0) values[key] = v;
  }
  const grade = gradeOf(values);
  const rows = CHECK_KEYS.filter(({ key }) => values[key] !== undefined);

  return (
    <div className="calc grade-check">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.inputsTitle}</h3>
        <p className="calc-hint">{l.inputsHint}</p>
        <div className="calc-fields grade-fields">
          {CHECK_KEYS.map(({ key, unit, step }) => (
            <div className="calc-field" key={key}>
              <label className="form-label" htmlFor={`${id}-${key}`}>
                {names[key]}
                {unit && <bdi dir="ltr"> ({unit})</bdi>}
              </label>
              <input
                id={`${id}-${key}`}
                name={key}
                className="form-control"
                type="number"
                inputMode="decimal"
                min={0}
                step={step}
                dir="ltr"
                value={raw[key] ?? ""}
                onChange={(e) => setRaw((r) => ({ ...r, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        <ol className="grade-ladder" aria-hidden="true">
          {LADDER.map((g) => (
            <li key={g} data-grade={g} data-active={g === grade}>
              <span>{l.grades[g]}</span>
            </li>
          ))}
        </ol>
        {grade === null ? (
          <p className="calc-hint">{l.empty}</p>
        ) : (
          <>
            <div className="grade-verdict" data-grade={grade}>
              <strong>{l.grades[grade]}</strong>
              <p>{l.verdicts[grade]}</p>
            </div>
            <div className="grade-table" tabIndex={0} role="region" aria-label={l.resultTitle}>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{l.parameter}</th>
                    <th scope="col">{l.yours}</th>
                    {GRADE_LIMITS.map((g) => (
                      <th scope="col" key={g.grade}>
                        {l.grades[g.grade]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ key }) => (
                    <tr key={key}>
                      <th scope="row">{names[key]}</th>
                      <td>
                        <bdi dir="ltr">{values[key]}</bdi>
                      </td>
                      {GRADE_LIMITS.map((g) => {
                        const limit = g.limits[key];
                        if (!limit) return <td key={g.grade}>—</td>;
                        const ok = limit.ok(values[key]!);
                        return (
                          <td key={g.grade} data-ok={ok}>
                            <span aria-hidden="true">{ok ? "✓" : "✗"}</span> <bdi dir="ltr">{limit.label}</bdi>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-secondary" onClick={() => setRaw({})}>
            <span>{l.reset}</span>
          </button>
          <a className="ux-button ux-button-primary" href={quoteHref}>
            <span>{l.quote}</span>
            <i aria-hidden="true">→</i>
          </a>
        </div>
      </div>
    </div>
  );
}
