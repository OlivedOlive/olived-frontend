"use client";

import { useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { shopPrice, type ShopInput } from "@/content/market-news";
import { UNIT_SIZES, type Currency } from "@/content/trade-facts";
import { Choices } from "./ContainerPlanner";
import { amount, CurrencyField, Field, money, NumberField, sizeText, ToolFoot } from "./tool-kit";

type Mode = ShopInput["mode"];
const PARTS = ["cost", "trade", "shop", "vat"] as const;

/** Shop price calculator: from the cost of a bottle to its shelf price, or from the shelf price back to the most the buyer can pay. */
export function ShopPrice({ l, tool, sizeLabel, locale, quoteHref }: {
  l: SiteCopy["shopPrice"];
  tool: SiteCopy["landedCost"];
  sizeLabel: string;
  locale: string;
  quoteHref: string;
}) {
  const id = useId();
  const [mode, setMode] = useState<Mode>("shelf");
  const [currency, setCurrency] = useState<Currency>("EUR");
  const [ml, setMl] = useState(750);
  const [typed, setTyped] = useState({ cost: "", shelf: "", trade: "", shop: "", vat: "" });
  const field = (key: keyof typeof typed, label: string) => (
    <NumberField id={`${id}-${key}`} label={label} value={typed[key]} onChange={(v) => setTyped((t) => ({ ...t, [key]: v }))} />
  );
  const result = shopPrice({ mode, amount: amount(mode === "shelf" ? typed.cost : typed.shelf), trade: amount(typed.trade), shop: amount(typed.shop), vat: amount(typed.vat) });
  const exact = money(locale, currency);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
  const lines = result ? [
    ...(mode === "cost" ? [{ label: l.most, value: result.cost }] : []),
    { label: l.toShop, value: result.toShop },
    { label: l.noVat, value: result.net },
    { label: l.shelf, value: result.shelf },
    ...(mode === "shelf" ? [{ label: tool.perLitre, value: (result.shelf * 1000) / ml }] : []),
  ] : [];

  return (
    <div className="calc tool-landed">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{tool.planTitle}</h3>
        <Choices<Mode> name={`${id}-mode`} legend={l.mode} options={(["shelf", "cost"] as const).map((v) => ({ value: v, label: l.modes[v] }))} value={mode} onChange={setMode} />
        <div className="calc-fields">
          {mode === "shelf" ? field("cost", l.cost) : field("shelf", l.shelf)}
          <CurrencyField id={`${id}-currency`} label={tool.currency} value={currency} onChange={setCurrency} />
          {field("trade", l.trade)}
          {field("shop", l.shop)}
          {field("vat", tool.vat)}
          <Field id={`${id}-ml`} label={sizeLabel}>
            <select id={`${id}-ml`} className="form-control" value={ml} onChange={(e) => setMl(Number(e.target.value))}>
              {UNIT_SIZES.map((s) => <option key={s} value={s}>{sizeText(s)}</option>)}
            </select>
          </Field>
        </div>
      </section>

      <section className="calc-card" aria-labelledby={`${id}-out`} aria-live="polite">
        <h3 id={`${id}-out`}>{l.resultTitle}</h3>
        {!result ? <p className="tool-empty">{l.empty}</p> : (
          <>
            <div className="calc-results">
              {lines.map((x) => <div key={x.label} className="calc-result"><span>{x.label}</span><strong dir="ltr">{exact(x.value)}</strong></div>)}
            </div>
            <h4 className="tool-sub">{l.partsTitle}</h4>
            <ul className="tool-parts">
              {PARTS.filter((p) => result.parts[p] > 0.004).map((p) => (
                <li key={p}>
                  <span>{l.parts[p]}</span>
                  <b dir="ltr">{exact(result.parts[p])}</b>
                  <small dir="ltr">{percent.format(result.parts[p] / result.shelf)}</small>
                  <i aria-hidden="true"><em style={{ width: `${(result.parts[p] / result.shelf) * 100}%` }} /></i>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <ToolFoot note={l.note} href={quoteHref} label={tool.quote} />
    </div>
  );
}
