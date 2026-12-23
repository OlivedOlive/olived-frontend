"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { fill } from "@/content/copy";

const WEIGHTS = ["kg", "tonne"] as const;
type Weight = (typeof WEIGHTS)[number];
/** What one euro is worth in a currency, and the text that names the source and its date. */
export type Rate = { currency: string; value: number; note?: string };
type Prices = {
  weight: Weight;
  setWeight: (w: Weight) => void;
  rate: Rate;
  rates: Rate[];
  setCurrency: (code: string) => void;
  /** "{currency} per kg", in the page's language. */
  units: Record<Weight, string>;
  /** The chosen unit: "USD per tonne". */
  unit: string;
  /** Decimals of a price in the chosen unit. */
  digits: number;
  /** Euros per kg → the amount in the chosen unit. */
  amount: (eurosPerKg: number) => number;
  /** An amount in the chosen unit, as money. `whole` leaves out the cents. */
  money: (amount: number, whole?: boolean) => string;
};

const Context = createContext<Prices | null>(null);

export function usePrices(): Prices {
  const prices = useContext(Context);
  if (!prices) throw new Error("usePrices needs <PriceUnits>");
  return prices;
}

/** The currency and the weight every price of the page is shown in. The first rate is the one shown first. */
export function PriceUnits({ locale, units, rates, children }: { locale: string; units: Record<Weight, string>; rates: Rate[]; children: ReactNode }) {
  const [weight, setWeight] = useState<Weight>("kg");
  const [currency, setCurrency] = useState(rates[0]!.currency);
  const prices = useMemo<Prices>(() => {
    const rate = rates.find((r) => r.currency === currency) ?? rates[0]!;
    const digits = weight === "tonne" || rate.currency === "JPY" ? 0 : 2;
    const format = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency: rate.currency, minimumFractionDigits: n, maximumFractionDigits: n });
    const exact = format(digits);
    const round = format(0);
    return {
      weight, setWeight, rate, rates, setCurrency, units, digits,
      unit: fill(units[weight], { currency: rate.currency }),
      amount: (v) => v * rate.value * (weight === "tonne" ? 1000 : 1),
      money: (v, whole) => (whole ? round : exact).format(v),
    };
  }, [weight, currency, units, rates, locale]);
  return <Context value={prices}>{children}</Context>;
}

export function UnitSwitch({ label, locale }: { label: string; locale: string }) {
  const { weight, setWeight, rate, rates, setCurrency, units } = usePrices();
  const names = new Intl.DisplayNames([locale], { type: "currency" });
  return (
    <div className="price-units" role="group" aria-label={label}>
      <span aria-hidden="true">{label}</span>
      <div>
        {rates.map(({ currency }) => (
          <button key={currency} type="button" title={names.of(currency)} aria-label={`${currency}, ${names.of(currency)}`} aria-pressed={rate.currency === currency} onClick={() => setCurrency(currency)}>{currency}</button>
        ))}
      </div>
      <div>
        {WEIGHTS.map((w) => (
          <button key={w} type="button" aria-pressed={weight === w} onClick={() => setWeight(w)}>{fill(units[w], { currency: "" }).replace(/^[\s/]+/, "")}</button>
        ))}
      </div>
    </div>
  );
}

/** Where the rate of the chosen currency comes from; nothing for euros. */
export function RateNote() {
  const { rate } = usePrices();
  return rate.note ? <span className="price-rate">{rate.note}</span> : null;
}

/** One price inside a text of the page, in the chosen unit. */
export function Price({ value }: { value: number }) {
  const { amount, money, unit } = usePrices();
  return <><b dir="ltr">{money(amount(value))}</b> <small>{unit}</small></>;
}
