"use client";

import { useId, useState } from "react";

/** Olive oil density used for every estimate, in kg per litre. */
const DENSITY = 0.916;
/** Bottle sizes from our packaging, in millilitres, with the usual bottles per carton. */
const SIZES = [
  { ml: 250, perCarton: 24 },
  { ml: 500, perCarton: 12 },
  { ml: 750, perCarton: 12 },
  { ml: 1000, perCarton: 6 },
  { ml: 3000, perCarton: 2 },
  { ml: 5000, perCarton: 2 },
] as const;
/**
 * The six bulk formats, in the order of t.bulk.formats.items: the lower capacity of each, in kg of
 * oil, and how many fit in a 40′ container (null when the format is not shipped in a container).
 */
const FORMATS = [
  { kg: 999 * DENSITY, perContainer: 21 },
  { kg: 208 * DENSITY, perContainer: 120 },
  { kg: 999 * DENSITY, perContainer: 21 },
  { kg: 22000 * DENSITY, perContainer: 1 },
  { kg: 28000, perContainer: null },
  { kg: 500000, perContainer: null },
] as const;

export type CalculatorLabels = {
  s1Title: string;
  bottleSize: string;
  bottles: string;
  litres: string;
  kilos: string;
  tonnes: string;
  s2Title: string;
  needTonnes: string;
  format: string;
  units: string;
  containers: string;
  s3Title: string;
  perCarton: string;
  cartonsPerPallet: string;
  palletsPerContainer: string;
  cartons: string;
  pallets: string;
  editable: string;
  note: string;
  quote: string;
};

const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
};
/** Isolated left-to-right so "500 ml" keeps its order in Arabic. */
const sizeLabel = (ml: number) => `\u2066${ml < 1000 ? `${ml} ml` : `${ml / 1000} L`}\u2069`;

/**
 * Buyer tool: converts bottles into litres, kilograms and tonnes, tonnes into bulk units and
 * containers, and bottles into cartons, pallets and containers. Estimates only, shown with a note.
 */
export function VolumeCalculator({ l, locale, formats, quoteHref }: { l: CalculatorLabels; locale: string; formats: string[]; quoteHref: string }) {
  const id = useId();
  const fmt = (n: number, digits = 0) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n);

  const [size, setSize] = useState(3);
  const [bottles, setBottles] = useState("10000");
  const [tonnesIn, setTonnesIn] = useState("20");
  const [format, setFormat] = useState(3);
  const [perCarton, setPerCarton] = useState<string>(String(SIZES[3].perCarton));
  const [cartonsPerPallet, setCartonsPerPallet] = useState("60");
  const [palletsPerContainer, setPalletsPerContainer] = useState("20");

  const ml = SIZES[size]!.ml;
  const litres = (num(bottles) * ml) / 1000;
  const kilos = litres * DENSITY;

  const f = FORMATS[format]!;
  const units = Math.ceil((num(tonnesIn) * 1000) / f.kg);
  const containers = f.perContainer ? Math.ceil(units / f.perContainer) : null;

  const cartons = num(perCarton) ? Math.ceil(num(bottles) / num(perCarton)) : 0;
  const pallets = num(cartonsPerPallet) ? Math.ceil(cartons / num(cartonsPerPallet)) : 0;
  const palletContainers = num(palletsPerContainer) ? Math.ceil(pallets / num(palletsPerContainer)) : 0;

  const field = (key: string, label: string, input: React.ReactNode) => (
    <div className="calc-field">
      <label className="form-label" htmlFor={`${id}-${key}`}>
        {label}
      </label>
      {input}
    </div>
  );
  const numberInput = (key: string, value: string, set: (v: string) => void) => (
    <input id={`${id}-${key}`} className="form-control" type="number" inputMode="decimal" min={0} dir="ltr" value={value} onChange={(e) => set(e.target.value)} />
  );
  const result = (label: string, value: string) => (
    <div className="calc-result">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );

  return (
    <div className="calc tool-volume">
      <section className="calc-card" aria-labelledby={`${id}-s1`}>
        <h3 id={`${id}-s1`}>{l.s1Title}</h3>
        <div className="calc-fields">
          {field(
            "size",
            l.bottleSize,
            <select
              id={`${id}-size`}
              className="form-control"
              value={size}
              onChange={(e) => {
                const i = Number(e.target.value);
                setSize(i);
                setPerCarton(String(SIZES[i]!.perCarton));
              }}
            >
              {SIZES.map((s, i) => (
                <option key={s.ml} value={i}>
                  {sizeLabel(s.ml)}
                </option>
              ))}
            </select>,
          )}
          {field("bottles", l.bottles, numberInput("bottles", bottles, setBottles))}
        </div>
        <div className="calc-results">
          {result(l.litres, fmt(litres))}
          {result(l.kilos, fmt(kilos))}
          {result(l.tonnes, fmt(kilos / 1000, 2))}
        </div>
      </section>

      <section className="calc-card" aria-labelledby={`${id}-s2`}>
        <h3 id={`${id}-s2`}>{l.s2Title}</h3>
        <div className="calc-fields">
          {field("tonnes", l.needTonnes, numberInput("tonnes", tonnesIn, setTonnesIn))}
          {field(
            "format",
            l.format,
            <select id={`${id}-format`} className="form-control" value={format} onChange={(e) => setFormat(Number(e.target.value))}>
              {formats.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>,
          )}
        </div>
        <div className="calc-results">
          {result(l.units, num(tonnesIn) ? fmt(units) : "0")}
          {result(l.containers, containers === null ? "—" : fmt(containers))}
        </div>
      </section>

      <section className="calc-card" aria-labelledby={`${id}-s3`}>
        <h3 id={`${id}-s3`}>{l.s3Title}</h3>
        <p className="calc-hint">{l.editable}</p>
        <div className="calc-fields calc-fields-3">
          {field("per-carton", l.perCarton, numberInput("per-carton", perCarton, setPerCarton))}
          {field("per-pallet", l.cartonsPerPallet, numberInput("per-pallet", cartonsPerPallet, setCartonsPerPallet))}
          {field("per-container", l.palletsPerContainer, numberInput("per-container", palletsPerContainer, setPalletsPerContainer))}
        </div>
        <div className="calc-results">
          {result(l.cartons, fmt(cartons))}
          {result(l.pallets, fmt(pallets))}
          {result(l.containers, fmt(palletContainers))}
        </div>
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <a className="ux-button ux-button-primary" href={quoteHref}>
          <span>{l.quote}</span>
          <i aria-hidden="true">→</i>
        </a>
      </div>
    </div>
  );
}
