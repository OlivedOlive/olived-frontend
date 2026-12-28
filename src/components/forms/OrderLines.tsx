"use client";

import { useId, useRef } from "react";
import { flushSync } from "react-dom";
import type { SiteCopy } from "@/content/copy";

type Choice = { value: string; label: string };
export type OrderLine = { product: string; format: string; size: string; quantity: string; unit: string };
/** What the lines are chosen from; the sizes of each format come from content/catalog.ts. */
export type OrderChoices = { products: Choice[]; formats: Choice[]; sizes: Record<string, string[]>; notSure: Choice };
type OrderText = SiteCopy["quote"]["order"];

/** The same limit and the same words as olived-backend enquiry-details.ts. */
export const ORDER_LINES_MAX = 12;
const ORDER_UNITS = ["pieces", "cases", "pallets"] as const;
type OrderUnit = (typeof ORDER_UNITS)[number];

// The form's memory keeps texts only (lib/form-draft): each line is held as one text.
export const packLine = (l: OrderLine) => [l.product, l.format, l.size, l.quantity, l.unit].join("|");
export const unpackLine = (text: string): OrderLine => {
  const [product = "", format = "", size = "", quantity = "", unit = ""] = text.split("|");
  return { product, format, size, quantity, unit: unit || ORDER_UNITS[0] };
};

const sizesOf = (format: string, c: OrderChoices) => c.sizes[format] ?? [...new Set(Object.values(c.sizes).flat())];
/** What a line still needs: the buyer names the product, the format and the size, or says "not sure yet". */
export const missingIn = (l: OrderLine) => (["product", "format", "size"] as const).filter((k) => !l[k]);

/** "ORZETA Sun · Glass · 750 ml · 600 pieces": the line as the sales team reads it. */
export const lineAnswer = (l: OrderLine) => [l.product, l.format, l.size, l.quantity && `${l.quantity} ${l.unit}`].filter(Boolean).join(" · ");

/** The quantities of all lines added up by unit: "1200 pieces + 2 pallets". */
export function orderTotal(lines: OrderLine[], name: (unit: OrderUnit) => string = (u) => u, number: (n: number) => string = String) {
  return ORDER_UNITS.map((u) => [u, lines.reduce((sum, l) => sum + (l.unit === u ? Number(l.quantity) : 0), 0)] as const)
    .filter(([, n]) => n > 0)
    .map(([u, n]) => `${number(n)} ${name(u)}`)
    .join(" + ");
}

/** A size reads "5 L" in Arabic too: left-to-right marks around it. */
const sizeLabel = (size: string) => `\u2066${size}\u2069`;

/** The line in the buyer's language, for the summary. */
export function lineShown(l: OrderLine, c: OrderChoices, t: OrderText, number: (n: number) => string, rtl: boolean) {
  const label = (list: Choice[], value: string) => [...list, c.notSure].find((x) => x.value === value)?.label ?? value;
  return [label(c.products, l.product), label(c.formats, l.format), l.size === c.notSure.value ? c.notSure.label : rtl && l.size ? sizeLabel(l.size) : l.size, l.quantity && `${number(Number(l.quantity))} ${t.units[l.unit as OrderUnit]}`].filter(Boolean).join(" · ");
}

/** An ORZETA order, line by line: product, format, size and quantity, and another line for each other bottle or tin. */
export function OrderLines({
  lines,
  onChange,
  choices,
  t,
  quantityLabel,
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
  quantityLabel: string;
  unitLabel: string;
  /** The first, empty choice of each list. */
  empty: string;
  number: (n: number) => string;
  rtl: boolean;
  error?: string;
}) {
  const uid = useId();
  const root = useRef<HTMLFieldSetElement>(null);
  const total = orderTotal(lines, (u) => t.units[u], number);

  const set = (at: number, part: Partial<OrderLine>) =>
    onChange(
      lines.map((l, i) => {
        if (i !== at) return l;
        const next = { ...l, ...part };
        // A size the new format does not come in is asked again.
        return next.size && next.size !== choices.notSure.value && !sizesOf(next.format, choices).includes(next.size) ? { ...next, size: "" } : next;
      }),
    );
  /** The next line starts from the last one, so another size of the same bottle is one choice away. */
  const add = () => {
    const last = lines.at(-1)!;
    flushSync(() => onChange([...lines, { ...last, size: "", quantity: "" }]));
    root.current?.querySelector<HTMLElement>(".order-line:last-child select")?.focus();
  };
  const remove = (at: number) => {
    flushSync(() => onChange(lines.filter((_, i) => i !== at)));
    root.current?.querySelector<HTMLElement>(".order-add")?.focus();
  };

  const select = (at: number, key: "product" | "format" | "size", list: Choice[]) => {
    const wrong = Boolean(error) && !lines[at]![key];
    return (
      <div className="form-group">
        <label className="form-label" htmlFor={`${uid}-${key}-${at}`}>
          {t[key]} <span className="text-gold">*</span>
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
      <legend className="form-label">{t.title}</legend>
      <p className="quote-hint">{t.hint}</p>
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
              {select(i, "product", choices.products)}
              {select(i, "format", [...choices.formats, choices.notSure])}
              {select(i, "size", [...sizesOf(line.format, choices).map((s) => ({ value: s, label: rtl ? sizeLabel(s) : s })), choices.notSure])}
              <div className="form-group order-quantity">
                <label className="form-label" htmlFor={`${uid}-quantity-${i}`}>
                  {quantityLabel}
                </label>
                <div className="quote-quantity">
                  <input
                    id={`${uid}-quantity-${i}`}
                    name="order-quantity"
                    type="text"
                    inputMode="numeric"
                    className="form-control"
                    value={line.quantity}
                    placeholder="600"
                    onChange={(e) => set(i, { quantity: e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 7) })}
                  />
                  <select name="order-unit" aria-label={unitLabel} className="form-control" value={line.unit} onChange={(e) => set(i, { unit: e.target.value })}>
                    {ORDER_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {t.units[u]}
                      </option>
                    ))}
                  </select>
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
