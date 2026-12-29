"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState } from "react";
import { fill, type SiteCopy } from "@/content/copy";
import { packLabel, PREVIEW_PACKS, type PreviewPackId } from "@/lib/studio/bottle-models";
import en, { type EditorMessages } from "@/lib/studio/i18n/editor/en";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import {
  cutLabel, keepLabel, labelHeight, LABEL_ACCEPT, LabelFileError, MAX_LABEL_MM, MIN_LABEL_MM, openLabel, screenCopy, suggestSize,
  type LabelFileProblem, type OpenedLabel,
} from "@/lib/studio/ready-label";

const BottleScene = dynamic(() => import("@/components/studio/BottleScene").then((m) => m.BottleScene), {
  ssr: false,
  loading: () => <div className="studio-model-canvas" aria-hidden="true" />,
});

const NO_ART = {};
const GOOD_DPI = 295;

/**
 * A label the buyer already has, on the bottle in 3D and flat in 2D. The file is opened in the browser and
 * sent nowhere; going on to the Studio keeps it in this browser until its owner saves it there.
 */
export function ReadyLabelPreview({ l, materials, preview, studioHref }: { l: SiteCopy["logoPreview"]["ready"]; materials: { pet: string; tin: string }; preview: EditorMessages["preview"]; studioHref: string }) {
  const id = useId();
  const [opened, setOpened] = useState<OpenedLabel | null>(null);
  const [opening, setOpening] = useState(false);
  const [problem, setProblem] = useState<LabelFileProblem | null>(null);
  const [bottle, setBottle] = useState<PreviewPackId>("marasca-1000");
  const [width, setWidth] = useState("");
  const [bleed, setBleed] = useState("0");
  const [label, setLabel] = useState<{ canvas: HTMLCanvasElement; widthMm: number; heightMm: number } | null>(null);
  const flat = useRef<HTMLCanvasElement>(null);
  const model = PREVIEW_PACKS.find((b) => b.id === bottle)!;
  const widthMm = Number(width.replace(",", ".")) || 0;
  const bleedMm = Math.min(10, Math.max(0, Number(bleed.replace(",", ".")) || 0));
  const heightMm = opened && widthMm ? labelHeight(opened, widthMm, bleedMm) : 0;
  const valid = [widthMm, heightMm].every((mm) => mm >= MIN_LABEL_MM && mm <= MAX_LABEL_MM);

  async function pick(file: File | undefined) {
    if (!file) return;
    setProblem(null);
    setOpening(true);
    try {
      const next = await openLabel(file);
      const size = suggestSize(next, model.area);
      setOpened(next);
      setWidth(String(size.widthMm ?? 170));
      setBleed(String(size.bleedMm));
    } catch (e) {
      setProblem(e instanceof LabelFileError ? e.problem : "broken");
    }
    setOpening(false);
  }

  useEffect(() => {
    if (!opened || !valid) return;
    const timer = setTimeout(() => {
      const canvas = screenCopy(cutLabel(opened, widthMm, bleedMm, 2048));
      setLabel({ canvas, widthMm, heightMm });
      const target = flat.current;
      if (!target) return;
      target.width = canvas.width;
      target.height = canvas.height;
      target.getContext("2d")?.drawImage(canvas, 0, 0);
    }, 200);
    return () => clearTimeout(timer);
  }, [opened, valid, widthMm, heightMm, bleedMm]);

  const dpi = opened && !opened.vector && widthMm ? Math.round(opened.widthPx / ((widthMm + bleedMm * 2) / 25.4)) : null;
  const fits = model.area && valid ? Math.abs(model.area.width - widthMm) <= 3 && Math.abs(model.area.height - heightMm) <= 3 : null;

  async function openStudio() {
    // Safari's storage sometimes never answers: the Studio opens all the same.
    if (opened) await Promise.race([keepLabel(opened.file), new Promise((resolve) => setTimeout(resolve, 4000))]);
    window.location.href = studioHref;
  }

  return (
    <div className="logo-tool">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.formTitle}</h3>
        <div className="calc-field">
          <label className="form-label" htmlFor={`${id}-file`}>{l.file}</label>
          <input id={`${id}-file`} className="form-control" type="file" accept={LABEL_ACCEPT} aria-describedby={`${id}-help`} onChange={(e) => void pick(e.target.files?.[0])} />
          <p id={`${id}-help`} className="calc-hint">{l.fileHelp}</p>
          {opening && <p role="status">{l.opening}</p>}
          {problem && <p className="tool-warn" role="alert">{l.errors[problem]}</p>}
        </div>
        <div className="calc-fields">
          <div className="calc-field">
            <label className="form-label" htmlFor={`${id}-bottle`}>{l.bottle}</label>
            <select id={`${id}-bottle`} className="form-control" value={bottle} onChange={(e) => setBottle(e.target.value as PreviewPackId)}>
              {PREVIEW_PACKS.map((b) => <option key={b.id} value={b.id}>{packLabel(b, materials)}</option>)}
            </select>
          </div>
          <div className="calc-field">
            <label className="form-label" htmlFor={`${id}-width`}>{l.width}</label>
            <input id={`${id}-width`} className="form-control" inputMode="decimal" value={width} onChange={(e) => setWidth(e.target.value)} />
          </div>
          <div className="calc-field">
            <label className="form-label" htmlFor={`${id}-bleed`}>{l.bleed}</label>
            <input id={`${id}-bleed`} className="form-control" inputMode="decimal" value={bleed} onChange={(e) => setBleed(e.target.value)} />
          </div>
        </div>
        {opened && valid && (
          <ul className="ready-facts" aria-live="polite">
            <li>{fill(l.size, { w: String(widthMm), h: String(heightMm) })}</li>
            <li data-tone={fits === false ? "warn" : undefined}>
              {fits === null ? l.sizeOpen : fits ? l.sizeFits : fill(l.sizeOther, { w: String(model.area!.width), h: String(model.area!.height) })}
            </li>
            <li data-tone={dpi !== null && dpi < GOOD_DPI ? "warn" : undefined}>
              {dpi === null ? l.sharpVector : dpi < GOOD_DPI ? fill(l.sharpLow, { dpi: String(dpi) }) : fill(l.sharpGood, { dpi: String(dpi) })}
            </li>
          </ul>
        )}
        <details className="ready-need">
          <summary>{l.needTitle}</summary>
          <ul>{l.needs.map((need) => <li key={need}>{need}</li>)}</ul>
        </details>
      </section>

      <section className="calc-card logo-stage" aria-labelledby={`${id}-out`}>
        <h3 id={`${id}-out`}>{l.view3d}</h3>
        <EditorI18nProvider messages={{ ...en, preview }}>
          <BottleScene format={model.format} volume={model.volume} part="unit" artwork={NO_ART} labels={label ? [label] : undefined}
            offset={7} labelHeight={84} yaw={-18} pitch={0} zoom={100} />
        </EditorI18nProvider>
        <h3>{l.view2d}</h3>
        <canvas ref={flat} className="ready-flat" hidden={!label} role="img" aria-label={l.view2d} />
        {!label && <p className="calc-hint">{l.empty}</p>}
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <button type="button" className="ux-button ux-button-primary" onClick={() => void openStudio()}>
            <span>{l.studio}</span>
            <i aria-hidden="true">→</i>
          </button>
        </div>
      </div>
    </div>
  );
}

/** The choice on top of the tool: a logo only, or a label that is already designed. */
export function BottleTool({ l, logo, label }: { l: SiteCopy["logoPreview"]["ready"]; logo: React.ReactNode; label: React.ReactNode }) {
  const id = useId();
  const [ready, setReady] = useState(false);
  // "?label=ready" opens the page on the ready label; read after the first paint, as the page is static.
  useEffect(() => {
    const timer = setTimeout(() => { if (new URLSearchParams(window.location.search).get("label") === "ready") setReady(true); });
    return () => clearTimeout(timer);
  }, []);
  return (
    <>
      <fieldset className="ready-mode">
        <legend>{l.choose}</legend>
        {[false, true].map((value) => (
          <label key={String(value)}>
            <input type="radio" name={`${id}-mode`} checked={ready === value} onChange={() => setReady(value)} />
            <span>{value ? l.modeLabel : l.modeLogo}</span>
          </label>
        ))}
      </fieldset>
      {ready ? label : logo}
    </>
  );
}
