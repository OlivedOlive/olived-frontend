"use client";

import {
  defaultBarHeight, gs1Office, hasPlaceholder, marketBarcode, MIN_MAGNIFICATION, MODULE_MM, moduleFor, nominalBarHeight,
  readBarcode, symbolModules, typedDigits, withCheckDigit,
} from "@/lib/studio/barcode";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt, rich } from "@/lib/studio/i18n/format";

/** GS1's own page to find the GS1 office of each country. */
const GS1_OFFICES_URL = "https://www.gs1.org/contact";

/**
 * Help under the barcode text: what the label shows, which GS1 office the number comes from, one-click fixes
 * (a missing check digit, leftover placeholder text) and a guide to getting the right number for the market.
 * `widthMm` is the space the block offers, when it is on the label.
 */
export function BarcodeHint({ text, widthMm, fitMm, barHeight, market, olivedBrand = false, onChange, onResize }: {
  text: string;
  widthMm?: number;
  /** The widest the barcode itself may be where it sits (its side of the label, less the safe margin). */
  fitMm?: number;
  barHeight?: number;
  market?: { code: string; name: string };
  /** ORZETA and Oussoul: numbers come from OLIVED's GS1 Tunisia membership. */
  olivedBrand?: boolean;
  onChange?: (text: string) => void;
  /** Sets the barcode's size in percent of the GS1 nominal size; offered as a fix when it is too small. */
  onResize?: (percent: number) => void;
}) {
  const t = useEditorText().barcode;
  const status = readBarcode(text);
  const digits = typedDigits(text);
  const expected = market ? marketBarcode(market.code) : null;
  const placeholderLeft = hasPlaceholder(text) && digits.length >= 6;

  // What the label shows.
  let line: { tone: "good" | "bad" | ""; text: string };
  let sizeFix: { percent: number; mm: number } | null = null;
  if (!status.ok) {
    line = status.reason === "checkDigit"
      ? { tone: "bad", text: fmt(t.checkDigit, { expected: status.expected ?? "" }) }
      : status.reason === "length"
        ? { tone: "bad", text: fmt(t.length, { n: digits.length }) }
        : { tone: "", text: t.type };
  } else if (widthMm === undefined) {
    line = { tone: "good", text: fmt(t.drawn, { kind: status.barcode.kind }) };
  } else {
    const barcode = status.barcode;
    const moduleMm = moduleFor(barcode, widthMm);
    const percent = Math.round((moduleMm / MODULE_MM) * 100);
    const bar = barHeight ?? defaultBarHeight(barcode, moduleMm);
    const small = moduleMm < MODULE_MM * MIN_MAGNIFICATION - 1e-6;
    const short = bar < nominalBarHeight(barcode, moduleMm) * .5 - .05;
    // The GS1 nominal size (100%) when it fits; otherwise the largest that fits, never under the 80% minimum.
    if (small) {
      const nominal = symbolModules(barcode) * MODULE_MM;
      const fits = fitMm === undefined ? 100 : Math.floor((fitMm / nominal) * 100);
      const target = Math.max(MIN_MAGNIFICATION * 100, Math.min(100, fits));
      sizeFix = { percent: target, mm: Math.round(nominal * target / 10) / 10 };
    }
    line = small
      ? { tone: "bad", text: fmt(t.small, { kind: barcode.kind, percent, mm: Math.ceil(symbolModules(barcode) * MODULE_MM * MIN_MAGNIFICATION) }) }
      : { tone: short ? "" : "good", text: fmt(t.good, { kind: barcode.kind, percent, bars: moduleMm.toFixed(2), height: bar.toFixed(1) }) + (short ? t.short : "") };
  }

  // Where the number comes from.
  const office = digits.length >= 3 ? gs1Office(status.ok ? status.barcode.digits : digits) : null;
  const wrongBrand = olivedBrand && office && office.prefix !== "619" && status.ok;
  const kindMismatch = status.ok && expected && status.barcode.kind !== "EAN-8" && status.barcode.kind !== expected.kind && expected.kind === "EAN-13";

  // One-click fixes.
  const fixes: { label: string; value: string }[] = [];
  if (!status.ok && digits.length === 12 && expected?.kind !== "UPC-A") {
    fixes.push({ label: fmt(t.addCheckDigit, { value: withCheckDigit(digits) }), value: withCheckDigit(digits) });
  }
  if (!status.ok && digits.length === 11 && expected?.kind === "UPC-A") {
    fixes.push({ label: fmt(t.addCheckDigit, { value: withCheckDigit(digits) }), value: withCheckDigit(digits) });
  }
  if (placeholderLeft) fixes.push({ label: t.removePlaceholder, value: digits });

  return (
    <span className="studio-barcode-help">
      <span className={`studio-barcode-hint ${line.tone === "good" ? "studio-barcode-good" : line.tone === "bad" ? "studio-barcode-bad" : ""}`}>{line.text}</span>
      {onResize && sizeFix && (
        <span className="flex flex-wrap gap-1.5">
          <button type="button" className="studio-place" onClick={(e) => { e.preventDefault(); onResize(sizeFix!.percent); }}>
            {fmt(t.fixSize, { percent: sizeFix.percent, mm: sizeFix.mm.toLocaleString() })}
          </button>
        </span>
      )}
      {office && (
        <span className="studio-barcode-office">
          {t.prefix} <strong dir="ltr">{office.prefix}</strong>
          {office.restricted ? t.restricted : office.office ? fmt(t.issued, { office: office.office }) : t.unknownOffice}
        </span>
      )}
      {wrongBrand && (
        <span className="studio-barcode-hint studio-barcode-bad">
          {t.wrongBrand}
        </span>
      )}
      {kindMismatch && (
        <span className="studio-barcode-hint">{fmt(t.upcInEan, { market: market!.name })}</span>
      )}
      {onChange && fixes.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {fixes.map((fix) => (
            <button key={fix.label} type="button" className="studio-place" onClick={(e) => { e.preventDefault(); onChange(fix.value); }}>{fix.label}</button>
          ))}
        </span>
      )}
      {/* Closed until asked for: open, it made the side panel very long. */}
      {market && <BarcodeGuide market={market} olivedBrand={olivedBrand} open={false} />}
    </span>
  );
}

/** How to get the right barcode number for the design's market and brand, step by step. */
function BarcodeGuide({ market, olivedBrand, open }: { market: { code: string; name: string }; olivedBrand: boolean; open: boolean }) {
  const t = useEditorText().barcode;
  const expected = marketBarcode(market.code);
  return (
    <details className="studio-barcode-guide" open={open}>
      <summary>{fmt(t.guideTitle, { market: market.name })}</summary>
      <ol>
        <li>
          <strong>{fmt(t.typeLine, { kind: expected.kind })}</strong> {fmt(t.digits, { n: expected.kind === "UPC-A" ? 12 : 13 })}{" "}
          {t.notes[market.code] ?? t.notes.other}
        </li>
        {olivedBrand ? (
          <li>
            <strong>{t.olivedTitle}</strong> {rich(t.olivedText, { prefix: <strong>619</strong> })}
          </li>
        ) : (
          <li>
            <strong>{t.ownerTitle}</strong> {t.ownerText}
            {" "}<a href={GS1_OFFICES_URL} target="_blank" rel="noreferrer">{t.findOffice}</a>.
          </li>
        )}
        <li><strong>{t.oneTitle}</strong> {t.oneText}</li>
        <li><strong>{t.fullTitle}</strong> {t.fullText}</li>
        <li><strong>{t.testTitle}</strong> {t.testText}</li>
      </ol>
    </details>
  );
}
