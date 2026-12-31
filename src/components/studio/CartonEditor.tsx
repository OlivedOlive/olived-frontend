"use client";

import { useEffect, useRef, useState } from "react";
import { AssetLibrary } from "@/components/studio/AssetLibrary";
import { barcodeNumber, cartonNumber } from "@/lib/studio/barcode";
import { CARTON_SIGNS, cartonCode, cartonSizeOf, cartonWeights, defaultCarton, EMPTY_ARTWORK } from "@/lib/studio/carton";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt, intlLocale, plur } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import type { Carton, DesignContent, DesignDetail } from "@/lib/studio/types";
import { useLeaving } from "@/lib/studio/use-leaving";
import { CartonView } from "./CartonView";

const SAVE_AFTER_MS = 900;
const SIDES = ["length", "width", "height"] as const;
const LOGO_BOARDS = ["kraft", "white", "brand"] as const;

/** A number typed in millimetres or kilos, with a comma or a point; undefined when it is not one. */
function numberIn(text: string, min: number, max: number) {
  const value = Number(text.replace(",", "."));
  return text.trim() && Number.isFinite(value) && value >= min && value <= max ? value : undefined;
}

/** The shipping carton of a design. Changes save by themselves with the design. */
export function CartonEditor({ design }: { design: DesignDetail }) {
  const { locale } = useStudioI18n();
  const t = useEditorText();
  const k = t.kit;
  const { template } = design;
  const editable = design.status === "DRAFT" || design.status === "CHANGES_REQUESTED";
  const [content] = useState<DesignContent>(() => design.versions[0]?.content ?? { fields: {}, colors: { primary: "#1c1a16", secondary: "#e8d9bc" } });
  const [carton, setCarton] = useState<Carton>(() => content.artwork?.carton ?? defaultCarton(content, template));
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");
  const [library, setLibrary] = useState(false);
  const [typed, setTyped] = useState(() => ({
    length: String(carton.size?.length ?? ""), width: String(carton.size?.width ?? ""), height: String(carton.size?.height ?? ""),
    netKg: String(carton.netKg ?? ""), grossKg: String(carton.grossKg ?? ""),
  }));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const waiting = useRef<Carton | null>(null);
  const line = useRef<Promise<void>>(Promise.resolve());

  /** Sends the newest carton, one save after the other. */
  const save = () => {
    clearTimeout(timer.current);
    line.current = line.current.then(async () => {
      const next = waiting.current;
      if (!next) return;
      waiting.current = null;
      setState("saving");
      const result = await postJson(`/designs/${design.id}/versions`, { content: { ...content, artwork: { ...EMPTY_ARTWORK, ...content.artwork, carton: next } }, autosave: true });
      setError(result.ok ? "" : result.error);
      if (!result.ok) waiting.current ??= next;
      setState(result.ok && !waiting.current ? "saved" : "idle");
    });
  };
  const saveNow = useRef(save);
  useEffect(() => { saveNow.current = save; });
  // Leaving the page sends what is not saved yet.
  useLeaving(() => { if (waiting.current) save(); });
  useEffect(() => {
    const leave = (event: BeforeUnloadEvent) => { if (waiting.current) { saveNow.current(); event.preventDefault(); } };
    window.addEventListener("beforeunload", leave);
    return () => { window.removeEventListener("beforeunload", leave); if (waiting.current) saveNow.current(); };
  }, []);

  function change(part: Partial<Carton>) {
    const next = { ...carton, ...part };
    setCarton(next);
    waiting.current = next;
    setState("idle");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => saveNow.current(), SAVE_AFTER_MS);
  }

  const units = carton.cols * carton.rows;
  const size = cartonSizeOf(carton, template);
  const code = cartonCode(carton, size);
  const weights = cartonWeights(carton, template);
  const number = (value: number, digits = 1) => new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: digits }).format(value);
  const bottleCode = barcodeNumber(content.fields.barcode ?? "");
  const suggested = bottleCode ? cartonNumber(bottleCode) : "";

  function typeSize(side: (typeof SIDES)[number], text: string) {
    const next = { ...typed, [side]: text };
    setTyped(next);
    const [length, width, height] = SIDES.map((name) => numberIn(next[name], 50, 1200));
    if (length && width && height) change({ size: { length, width, height } });
  }
  function typeWeight(key: "netKg" | "grossKg", text: string) {
    setTyped({ ...typed, [key]: text });
    if (!text.trim()) change({ [key]: undefined });
    else {
      const value = numberIn(text, .1, 2000);
      if (value) change({ [key]: value });
    }
  }
  const text = (key: "title" | "subtitle" | "lot" | "bestBefore", label: string, max: number) => (
    <label className="field">{label}
      <input className="input" value={carton[key]} maxLength={max} onChange={(e) => change({ [key]: e.target.value })} />
    </label>
  );
  const counter = (key: "cols" | "rows", label: string) => (
    <label className="field">{label}
      <select className="input" value={carton[key]} onChange={(e) => change({ [key]: Number(e.target.value) })}>
        {Array.from({ length: 12 }, (_, n) => <option key={n} value={n + 1}>{n + 1}</option>)}
      </select>
    </label>
  );

  return (
    <div className="wk-carton">
      <fieldset className="wk-carton-form card" disabled={!editable}>
        {!editable && <p className="studio-auth-alert text-sm">{k.cartonLocked}</p>}
        <section>
          <h2>{k.cartonBottles}</h2>
          <div className="wk-two">{counter("cols", k.cartonCols)}{counter("rows", k.cartonRows)}</div>
          <p className="text-sm text-mid">{plur(locale, k.cartonCount, units)}</p>
        </section>

        <section>
          <h2>{k.cartonSize}</h2>
          <div className="studio-segment flex-wrap" role="group" aria-label={k.cartonSize}>
            <button type="button" aria-pressed={!carton.size} onClick={() => change({ size: undefined })}>{k.cartonAuto}</button>
            <button type="button" aria-pressed={Boolean(carton.size)} onClick={() => {
              setTyped({ ...typed, length: String(size.length), width: String(size.width), height: String(size.height) });
              change({ size });
            }}>{k.cartonOwn}</button>
          </div>
          {carton.size ? (
            <div className="wk-three">
              {SIDES.map((side) => (
                <label className="field" key={side}>{k[side]}
                  <input className="input" inputMode="numeric" value={typed[side]} aria-invalid={numberIn(typed[side], 50, 1200) === undefined || undefined}
                    onChange={(e) => typeSize(side, e.target.value)} />
                </label>
              ))}
            </div>
          ) : <p className="text-sm text-mid">{k.cartonAutoNote}</p>}
        </section>

        <section>
          <h2>{k.cartonPrint}</h2>
          <div className="wk-two">{text("title", k.cartonBrand, 120)}{text("subtitle", k.cartonProduct, 160)}</div>
          <label className="field">{k.cartonNote}
            <textarea className="input py-2" rows={2} maxLength={300} value={carton.note} onChange={(e) => change({ note: e.target.value })} />
          </label>
          <div className="wk-board">
            <span>{k.cartonBoard}</span>
            <div className="studio-segment flex-wrap" role="group" aria-label={k.cartonBoard}>
              {LOGO_BOARDS.map((board) => (
                <button key={board} type="button" aria-pressed={carton.board === board}
                  onClick={() => change({ board, ink: board === "brand" ? content.colors.secondary : carton.board === "brand" ? "#1c1a16" : carton.ink })}>{k.boards[board]}</button>
              ))}
            </div>
            <label className="wk-ink">{k.cartonInk}<input type="color" value={carton.ink} onChange={(e) => change({ ink: e.target.value })} /></label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" data-option="images" className="btn btn-outline" onClick={() => setLibrary(true)}>{carton.logo ? k.cartonLogoChange : k.cartonLogo}</button>
            {carton.logo && <button type="button" className="btn btn-outline" onClick={() => change({ logo: undefined })}>{k.cartonLogoRemove}</button>}
          </div>
        </section>

        <section>
          <label className="field">{k.cartonCode}
            <input className="input" inputMode="numeric" dir="ltr" maxLength={20} value={carton.gtin} aria-describedby="wk-code-note" onChange={(e) => change({ gtin: e.target.value })} />
          </label>
          {suggested && suggested !== carton.gtin && (
            <button type="button" className="btn btn-outline justify-self-start" onClick={() => change({ gtin: suggested })}>{k.cartonCodeMake}</button>
          )}
          <p id="wk-code-note" role="status" className={`text-sm ${code.number.ok || code.number.reason === "none" ? "text-mid" : "text-danger"}`}>
            {code.number.ok ? `${fmt(k.cartonCodeOk, { mm: number(code.bar, 2) })}${code.label ? ` ${k.cartonCodeLabel}` : ""}`
              : code.number.reason === "none" ? k.cartonCodeNone
                : code.number.reason === "length" ? k.cartonCodeLength : fmt(k.cartonCodeCheck, { digit: code.number.expected ?? "" })}
          </p>
          <div className="wk-two">
            {text("lot", k.cartonLot, 60)}{text("bestBefore", k.cartonBest, 60)}
            <label className="field">{k.cartonNet}
              <input className="input" inputMode="decimal" value={typed.netKg} placeholder={number(weights.net)} onChange={(e) => typeWeight("netKg", e.target.value)} />
            </label>
            <label className="field">{k.cartonGross}
              <input className="input" inputMode="decimal" value={typed.grossKg} onChange={(e) => typeWeight("grossKg", e.target.value)} />
            </label>
          </div>
          <p className="text-sm text-mid">{fmt(k.cartonWeightNote, { kg: number(weights.gross) })}</p>
        </section>

        <section>
          <h2>{k.cartonSigns}</h2>
          <div className="wk-signs">
            {CARTON_SIGNS.map((sign) => {
              const on = carton.signs.includes(sign);
              return (
                <label key={sign} data-chosen={on || undefined}>
                  <input type="checkbox" checked={on} onChange={() => change({
                    signs: on ? carton.signs.filter((one) => one !== sign) : [...carton.signs, sign],
                    ...(sign === "stack" ? { stack: on ? undefined : carton.stack ?? 5 } : {}),
                  })} />
                  {k.signs[sign]}
                </label>
              );
            })}
          </div>
          {carton.signs.includes("stack") && (
            <label className="field">{k.cartonStack}
              <select className="input" value={carton.stack ?? 5} onChange={(e) => change({ stack: Number(e.target.value) })}>
                {Array.from({ length: 30 }, (_, n) => <option key={n} value={n + 1}>{n + 1}</option>)}
              </select>
            </label>
          )}
        </section>
      </fieldset>

      <div className="wk-carton-side card">
        <CartonView carton={carton} content={content} template={template} title={design.name} downloads />
        {error ? <p role="alert" className="studio-auth-alert">{error}</p>
          : <p role="status" className="wk-carton-saved">{state === "saving" ? k.cartonSaving : state === "saved" ? k.cartonSaved : ""}</p>}
      </div>
      {library && <AssetLibrary onClose={() => setLibrary(false)} onPick={(url) => { change({ logo: url }); setLibrary(false); }} />}
    </div>
  );
}
