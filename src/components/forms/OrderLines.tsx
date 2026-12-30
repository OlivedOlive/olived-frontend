"use client";

import { useId, useRef } from "react";
import { flushSync } from "react-dom";
import type { SiteCopy } from "@/content/copy";

type Choice = { value: string; label: string };
export type OrderLine = { product: string; format: string; size: string; quantity: string; unit: string };
type Part = "product" | "format" | "size";
/** What the lines of one kind of request are chosen from; the sizes of each format come from content/catalog.ts. */
export type OrderChoices = {
  products: Choice[];
  formats: Choice[];
  /** Absent where the format has no sizes: bulk oil. */
  sizes?: Record<string, string[]>;
  notSure: Choice;
  units: Choice[];
  /** Products with no format to choose: a sample of bulk oil. */
  bare?: string[];
  /** Tonnes may be written "22.5". */
  decimals?: boolean;
  text: { title: string; hint: string; error: string; quantity: string; example: string } & Record<Part, string>;
  /** The next line starts empty, not from the last one. */
  fresh?: boolean;
};
export type OrderText = SiteCopy["quote"]["order"];

/** The same limit and the same words as olived-backend enquiry-details.ts. */
export const ORDER_LINES_MAX = 12;

// The form's memory keeps texts only (lib/form-draft): each line is held as one text.
export const packLine = (l: OrderLine) => [l.product, l.format, l.size, l.quantity, l.unit].join("|");
export const unpackLine = (text: string): OrderLine => {
  const [product = "", format = "", size = "", quantity = "", unit = ""] = text.split("|");
  return { product, format, size, quantity, unit };
};

const sizesOf = (format: string, c: OrderChoices) => (c.sizes ? (c.sizes[format] ?? [...new Set(Object.values(c.sizes).flat())]) : []);
/** What the buyer chooses in a line. */
const partsOf = (l: OrderLine, c: OrderChoices): Part[] => (c.bare?.includes(l.product) ? ["product"] : c.sizes ? ["product", "format", "size"] : ["product", "format"]);
/** What a line still needs: the buyer chooses each part, or says "not sure yet". */
export const missingIn = (l: OrderLine, c: OrderChoices) => partsOf(l, c).filter((k) => !l[k]);

/** The number typed: "1,200", "1.200" and "1 200" are twelve hundred, "22.5" and "22,5" are twenty-two and a half. */
function amountOf(l: OrderLine) {
  const text = l.quantity.trim();
  const plain = /^\d{1,3}([.,\s]\d{3})+$/.test(text) ? text.replace(/\D/g, "") : text.replace(/\s/g, "").replace(",", ".");
  const n = Math.round(Number(plain) * 100) / 100;
  return Number.isFinite(n) ? Math.min(n, 9_999_999) : 0;
}
const unitOf = (l: OrderLine, c: OrderChoices) => c.units.find((u) => u.value === l.unit) ?? c.units[0]!;
const amountAnswer = (n: number, unit: string) => `${n} ${n === 1 && unit === "samples" ? "sample" : unit}`;

/** "ORZETA Sun · Glass · 750 ml · 600 pieces": the line as the sales team reads it. */
export const lineAnswer = (l: OrderLine, c: OrderChoices) =>
  [...partsOf(l, c).map((k) => l[k]), amountOf(l) > 0 && amountAnswer(amountOf(l), unitOf(l, c).value)].filter(Boolean).join(" · ");

/** The quantities of all lines added up by unit. */
const totals = (lines: OrderLine[], c: OrderChoices) =>
  c.units.map((unit) => [unit, Math.round(lines.reduce((sum, l) => sum + (unitOf(l, c) === unit ? amountOf(l) : 0), 0) * 100) / 100] as const).filter(([, n]) => n > 0);
/** "1200 pieces + 2 pallets", as the sales team reads it. */
export const orderTotal = (lines: OrderLine[], c: OrderChoices) => totals(lines, c).map(([u, n]) => amountAnswer(n, u.value)).join(" + ");

/** A size reads "5 L" in Arabic too: left-to-right marks around it. */
const sizeLabel = (size: string) => `\u2066${size}\u2069`;

/** The line in the buyer's language, for the summary. */
export function lineShown(l: OrderLine, c: OrderChoices, number: (n: number) => string, rtl: boolean) {
  const label = (list: Choice[], value: string) => [...list, c.notSure].find((x) => x.value === value)?.label ?? value;
  const said: Record<Part, string> = {
    product: label(c.products, l.product),
    format: label(c.formats, l.format),
    size: l.size === c.notSure.value ? c.notSure.label : rtl && l.size ? sizeLabel(l.size) : l.size,
  };
  return [...partsOf(l, c).map((k) => said[k]), amountOf(l) > 0 && `${number(amountOf(l))} ${unitOf(l, c).label}`].filter(Boolean).join(" · ");
}

/** What the buyer asks for, line by line: product, format, size and quantity, and another line for each other one. */
export function OrderLines({
  lines,
  onChange,
  choices,
  t,
  unitLabel,
  empty,
  number,
  rtl,
  error,
}: {
  lines: OrderLine[];
  onChange: (lines: OrderLine[]) => void;
  choices: OrderChoices;
  t: OrderText;
  unitLabel: string;
  /** The first, empty choice of each list. */
  empty: string;
  number: (n: number) => string;
  rtl: boolean;
  error?: string;
}) {
  const uid = useId();
  const root = useRef<HTMLFieldSetElement>(null);
  const total = totals(lines, choices).map(([u, n]) => `${number(n)} ${u.label}`).join(" + ");

  const set = (at: number, part: Partial<OrderLine>) =>
    onChange(
      lines.map((l, i) => {
        if (i !== at) return l;
        const next = { ...l, ...part };
        if (choices.bare?.includes(next.product)) return { ...next, format: "", size: "" };
        if (!choices.sizes) return next;
        // A size the new format does not come in is asked again.
        return next.size && next.size !== choices.notSure.value && !sizesOf(next.format, choices).includes(next.size) ? { ...next, size: "" } : next;
      }),
    );
  /** The next line starts from the last one, so another size of the same bottle is one choice away. */
  const add = () => {
    const last = lines.at(-1)!;
    const start = choices.fresh ? { product: "", format: "" } : choices.sizes ? {} : { format: "" };
    flushSync(() => onChange([...lines, { ...last, ...start, size: "", quantity: "" }]));
    root.current?.querySelector<HTMLElement>(".order-line:last-child select")?.focus();
  };
  const remove = (at: number) => {
    flushSync(() => onChange(lines.filter((_, i) => i !== at)));
    root.current?.querySelector<HTMLElement>(".order-add")?.focus();
  };

  const select = (at: number, key: Part, list: Choice[]) => {
    const wrong = Boolean(error) && !lines[at]![key];
    return (
      <div key={key} className="form-group">
        <label className="form-label" htmlFor={`${uid}-${key}-${at}`}>
          {choices.text[key]} <span className="text-gold">*</span>
        </label>
        <select
          id={`${uid}-${key}-${at}`}
          name={`order-${key}`}
          className="form-control"
          value={lines[at]![key]}
          aria-required
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? `${uid}-error` : undefined}
          onChange={(e) => set(at, { [key]: e.target.value })}
        >
          <option value="">{empty}</option>
          {list.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <fieldset ref={root} className="form-group form-full order">
      <legend className="form-label">{choices.text.title}</legend>
      <p className="quote-hint">{choices.text.hint}</p>
      <ol className="order-lines">
        {lines.map((line, i) => (
          <li key={i} className="order-line">
            <div className="order-line-top">
              <span aria-hidden="true">{i + 1}</span>
              {lines.length > 1 && (
                <button type="button" className="order-remove" aria-label={t.remove.replace("{n}", String(i + 1))} onClick={() => remove(i)}>
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
            <div className="order-fields">
              {partsOf(line, choices).map((key) =>
                select(
                  i,
                  key,
                  key === "product"
                    ? choices.products
                    : key === "format"
                      ? [...choices.formats, choices.notSure]
                      : [...sizesOf(line.format, choices).map((s) => ({ value: s, label: rtl ? sizeLabel(s) : s })), choices.notSure],
                ),
              )}
              <div className="form-group order-quantity">
                <label className="form-label" htmlFor={`${uid}-quantity-${i}`}>
                  {choices.text.quantity}
                </label>
                <div className={choices.units.length > 1 ? "quote-quantity" : undefined}>
                  <input
                    id={`${uid}-quantity-${i}`}
                    name="order-quantity"
                    type="text"
                    inputMode={choices.decimals ? "decimal" : "numeric"}
                    className="form-control"
                    value={line.quantity}
                    placeholder={choices.text.example}
                    onChange={(e) => set(i, { quantity: choices.decimals ? e.target.value.replace(/[^\d.,\s]/g, "").slice(0, 10) : e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 7) })}
                  />
                  {choices.units.length > 1 && (
                    <select name="order-unit" aria-label={unitLabel} className="form-control" value={unitOf(line, choices).value} onChange={(e) => set(i, { unit: e.target.value })}>
                      {choices.units.map((u) => (
                        <option key={u.value} value={u.value}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {error && (
        <p id={`${uid}-error`} role="alert" className="mt-2 text-small text-[#f0a493]">
          {error}
        </p>
      )}
      <div className="order-foot">
        {lines.length < ORDER_LINES_MAX && (
          <button type="button" className="order-add" onClick={add}>
            <span aria-hidden="true">+</span> {t.add}
          </button>
        )}
        {total && (
          <p className="order-total" aria-live="polite">
            {t.total} <strong>{total}</strong>
          </p>
        )}
      </div>
    </fieldset>
  );
}
