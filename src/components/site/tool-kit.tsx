"use client";

import type { ReactNode } from "react";
import { formatSize } from "@/content/catalog";
import { CURRENCIES, type Currency } from "@/content/trade-facts";

/** A typed amount as a number: empty, negative or unreadable counts as 0, and a comma as a decimal point. */
export const amount = (v: string) => {
  const n = Number(v.trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/** A bottle size that keeps its order inside Arabic text ("750 ml", never "ml 750"). */
export const sizeText = (ml: number) => `\u2066${formatSize(ml)}\u2069`;

export function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="calc-field">
      <label className="form-label" htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

/** A number typed by the buyer. Text with a decimal keypad: a comma works too, and the wheel changes nothing. */
export function NumberField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <Field id={id} label={label}>
      <input id={id} className="form-control" type="text" inputMode="decimal" autoComplete="off" dir="ltr" maxLength={14} value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))} />
    </Field>
  );
}

export function CurrencyField({ id, label, value, onChange }: { id: string; label: string; value: Currency; onChange: (value: Currency) => void }) {
  return (
    <Field id={id} label={label}>
      <select id={id} className="form-control" value={value} onChange={(e) => onChange(e.target.value as Currency)}>
        {CURRENCIES.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    </Field>
  );
}

/** Money in the page's language; small amounts keep more decimals (a price per kg or per bottle). */
export const money = (locale: string, currency: string, digits = 2) => {
  const f = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (v: number) => f.format(v);
};

/** The note and the main action under a tool. */
export function ToolFoot({ note, href, label }: { note: string; href: string; label: string }) {
  return (
    <div className="calc-foot">
      <p>{note}</p>
      <div className="ux-actions">
        <a className="ux-button ux-button-primary" href={href}>
          <span>{label}</span>
          <i aria-hidden="true">→</i>
        </a>
      </div>
    </div>
  );
}
