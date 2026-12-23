"use client";

import { useId, useState } from "react";
import { fill } from "@/content/copy";
import { usePrices } from "./PriceUnits";

/** A country: its last price in euros per kg, the texts of the other columns, and its earlier prices for the small line. */
export type PriceRow = { code: string; name: string; when: string; price: number; cells: string[]; trend: number[]; small?: boolean };

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
const quoted = (s: string | number) => `"${String(s).replaceAll('"', '""')}"`;

/** The prices of the period as a small line, without figures: the shape only. */
function Spark({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const low = Math.min(...values);
  const span = Math.max(...values) - low || 1;
  const at = (v: number, i: number) => [4 + (i / (values.length - 1)) * 102, 26 - ((v - low) / span) * 20] as const;
  const [x, y] = at(values.at(-1)!, values.length - 1);
  return (
    <svg className="price-spark" viewBox="0 0 110 32" width="110" height="32" aria-hidden="true">
      <polyline points={values.map((v, i) => at(v, i).map((n) => n.toFixed(1)).join(",")).join(" ")} />
      <circle cx={x} cy={y} r="3" />
    </svg>
  );
}

/** One price per country, in the unit the visitor chose, with a download. With `find`, a long list: a search field, the first rows, and a button for the others. */
export function PriceTable({ rows, columns, labels, file, find }: {
  rows: PriceRow[];
  /** The names of the columns that follow the price, one for each of a row's `cells`. */
  columns: string[];
  labels: { country: string; trend: string; small: string; download: string };
  file: string;
  find?: { label: string; all: string; none: string; first: number };
}) {
  const id = useId();
  const { amount, money, unit, digits } = usePrices();
  const [word, setWord] = useState("");
  const [open, setOpen] = useState(false);
  const wanted = plain(word.trim());
  const matches = (r: PriceRow) => plain(r.name).includes(wanted);
  const shown = (r: PriceRow, i: number) => (wanted ? matches(r) : open || !find || i < find.first);

  const download = () => {
    const lines = [
      [labels.country, "", unit, ...columns],
      ...rows.map((r) => [r.name, r.when, amount(r.price).toFixed(digits), ...r.cells]),
    ];
    // The mark at the start tells Excel that the accents are UTF-8.
    const url = URL.createObjectURL(new Blob([`\uFEFF${lines.map((l) => l.map(quoted).join(",")).join("\r\n")}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${file}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="price-list">
      {find && (
        <div className="calc-field price-find">
          <label className="form-label" htmlFor={id}>{find.label}</label>
          <input id={id} type="search" className="form-control" value={word} autoComplete="off" onChange={(e) => setWord(e.target.value)} />
        </div>
      )}
      <div className="cmp-scroll">
        <table className="price-table price-table-world">
          <thead>
            <tr>
              <th scope="col">{labels.country}</th>
              <th scope="col">{unit}</th>
              {columns.map((c) => <th key={c} scope="col">{c}</th>)}
              <th scope="col" className="price-wide">{labels.trend}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.code} data-code={r.code} hidden={!shown(r, i)}>
                <th scope="row">
                  {r.name}
                  <small>{r.when}</small>
                  {r.small && <em>{labels.small}</em>}
                </th>
                <td><b dir="ltr">{money(amount(r.price))}</b></td>
                {r.cells.map((c, k) => <td key={columns[k]}><span dir="ltr">{c}</span></td>)}
                <td className="price-wide"><Spark values={r.trend} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {find && wanted && !rows.some(matches) && <p role="status">{find.none}</p>}
      <div className="price-actions">
        {find && !wanted && !open && rows.length > find.first && (
          <button type="button" className="ux-button ux-button-secondary" onClick={() => setOpen(true)}>{fill(find.all, { n: rows.length })}</button>
        )}
        <button type="button" className="tool-link price-download" onClick={download}>{labels.download}</button>
      </div>
    </div>
  );
}
