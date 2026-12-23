"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { packLabel, PREVIEW_PACKS, type PreviewPackId } from "@/lib/studio/bottle-models";
import en, { type EditorMessages } from "@/lib/studio/i18n/editor/en";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { FACES, LABEL_SIZE, WRAP_PANEL_WIDTH } from "@/lib/studio/label-artwork";
import type { PanelFace } from "@/lib/studio/types";

const BottleScene = dynamic(() => import("@/components/studio/BottleScene").then((m) => m.BottleScene), {
  ssr: false,
  loading: () => <div className="studio-model-canvas" aria-hidden="true" />,
});

/** Packs whose front is wider than the narrow panel of a glass bottle: its width for its height. */
const WIDE_FRONT: Record<string, number> = { Tin: 0.72, PET: 0.88 };
/** The words follow the width of a bottle label; a wide front has room for smaller ones. */
const MAX_EM = { withLogo: LABEL_SIZE * 0.43, alone: LABEL_SIZE * 0.6 };
const COLOURS = {
  cream: { paper: "#f3ead6", ink: "#2f3b22", line: "#b08a3e" },
  green: { paper: "#3f5f2f", ink: "#fff8e6", line: "#d9c07a" },
  black: { paper: "#1d1d1b", ink: "#efe2b8", line: "#b08a3e" },
  gold: { paper: "#c9a45c", ink: "#1d1d1b", line: "#1d1d1b" },
} as const;
type Colour = keyof typeof COLOURS;
const TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;
const sizeLabel = (ml: number) => (ml >= 1000 ? `${ml / 1000} L` : `${ml} ml`);

/** Words of a line broken to fit a width, at most `max` lines. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, max);
}

/** The six faces of the label: the front carries the logo and the words, the others the colour. */
function drawFaces(colour: Colour, logo: HTMLImageElement | null, brand: string, product: string, volume: number, format: string) {
  const { paper, ink, line } = COLOURS[colour];
  const faces: Partial<Record<PanelFace, HTMLCanvasElement>> = {};
  for (const face of FACES) {
    const canvas = document.createElement("canvas");
    const wide = face === "top" || face === "bottom";
    canvas.width = wide ? LABEL_SIZE : face === "front" && WIDE_FRONT[format] ? Math.round(LABEL_SIZE * WIDE_FRONT[format]) : WRAP_PANEL_WIDTH;
    canvas.height = LABEL_SIZE;
    const ctx = canvas.getContext("2d");
    faces[face] = canvas;
    if (!ctx) continue;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (face !== "front") continue;
    const w = canvas.width;
    const h = canvas.height;
    const em = Math.min(w, logo ? MAX_EM.withLogo : MAX_EM.alone);
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    let y = h * 0.1;
    if (logo) {
      const ratio = logo.naturalWidth / logo.naturalHeight || 1;
      let lw = w * 0.72;
      let lh = lw / ratio;
      if (lh > h * 0.3) {
        lh = h * 0.3;
        lw = lh * ratio;
      }
      ctx.drawImage(logo, (w - lw) / 2, y, lw, lh);
      y += lh + h * 0.06;
    } else {
      y = h * 0.3;
    }
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = `bold ${em * 0.2}px Georgia, serif`;
    for (const text of wrap(ctx, brand.trim(), w * 0.84, 2)) {
      ctx.fillText(text, w / 2, y);
      y += em * 0.23;
    }
    ctx.fillStyle = line;
    ctx.fillRect(w * 0.3, y + 6, w * 0.4, 2);
    y += 22;
    ctx.fillStyle = ink;
    ctx.font = `italic ${em * 0.11}px Georgia, serif`;
    for (const text of wrap(ctx, product.trim(), w * 0.84, 3)) {
      ctx.fillText(text, w / 2, y);
      y += em * 0.14;
    }
    ctx.font = `bold ${em * 0.14}px Georgia, serif`;
    ctx.fillText(sizeLabel(volume), w / 2, h * 0.86);
  }
  return faces;
}

/**
 * The buyer's logo and brand name on a private label bottle, in the Studio's 3D viewer. The logo
 * file is read in the browser only: it is never uploaded.
 */
export function LogoPreview({ l, materials, preview, studioHref, quoteHref }: {
  l: SiteCopy["logoPreview"];
  materials: { pet: string; tin: string };
  preview: EditorMessages["preview"];
  studioHref: string;
  quoteHref: string;
}) {
  const id = useId();
  const [logo, setLogo] = useState<HTMLImageElement | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [brand, setBrand] = useState("");
  const [product, setProduct] = useState(l.productDefault);
  const [bottle, setBottle] = useState<PreviewPackId>("marasca-750");
  const [colour, setColour] = useState<Colour>("cream");
  const [artwork, setArtwork] = useState<Partial<Record<PanelFace, HTMLCanvasElement>>>({});
  const model = PREVIEW_PACKS.find((b) => b.id === bottle)!;

  useEffect(() => {
    // Fonts first, so the label is not drawn in a fallback face.
    let live = true;
    void document.fonts.ready.then(() => {
      if (live) setArtwork(drawFaces(colour, logo, brand || l.brandPlaceholder, product, model.volume, model.format));
    });
    return () => {
      live = false;
    };
  }, [colour, logo, brand, product, model.volume, model.format, l.brandPlaceholder]);

  useEffect(() => () => {
    if (logoUrl) URL.revokeObjectURL(logoUrl);
  }, [logoUrl]);

  async function pick(file: File | undefined) {
    setError(false);
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
      setError(true);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      URL.revokeObjectURL(url);
      setError(true);
      return;
    }
    setLogoUrl(url);
    setLogo(img);
  }

  return (
    <div className="logo-tool">
      <section className="calc-card" aria-labelledby={`${id}-in`}>
        <h3 id={`${id}-in`}>{l.formTitle}</h3>
        <div className="calc-field">
          <label className="form-label" htmlFor={`${id}-logo`}>{l.logo}</label>
          <input
            id={`${id}-logo`}
            className="form-control"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-describedby={`${id}-logo-help`}
            onChange={(e) => void pick(e.target.files?.[0])}
          />
          <p id={`${id}-logo-help`} className="calc-hint">{l.logoHelp}</p>
          {error && <p className="tool-warn" role="alert">{l.logoError}</p>}
          {logo && (
            <button type="button" className="tool-link" onClick={() => { setLogo(null); setLogoUrl(null); }}>
              {l.removeLogo}
            </button>
          )}
        </div>
        <div className="calc-fields">
          <div className="calc-field">
            <label className="form-label" htmlFor={`${id}-brand`}>{l.brand}</label>
            <input id={`${id}-brand`} className="form-control" maxLength={32} placeholder={l.brandPlaceholder} value={brand} onChange={(e) => setBrand(e.target.value)} />
          </div>
          <div className="calc-field">
            <label className="form-label" htmlFor={`${id}-product`}>{l.product}</label>
            <input id={`${id}-product`} className="form-control" maxLength={48} value={product} onChange={(e) => setProduct(e.target.value)} />
          </div>
          <div className="calc-field">
            <label className="form-label" htmlFor={`${id}-bottle`}>{l.bottle}</label>
            <select id={`${id}-bottle`} className="form-control" value={bottle} onChange={(e) => setBottle(e.target.value as PreviewPackId)}>
              {PREVIEW_PACKS.map((b) => (
                <option key={b.id} value={b.id}>{packLabel(b, materials)}</option>
              ))}
            </select>
          </div>
          <fieldset className="tool-swatches">
            <legend className="form-label">{l.colour}</legend>
            <div>
              {(Object.keys(COLOURS) as Colour[]).map((key) => (
                <label key={key} title={l.colours[key]}>
                  <input type="radio" name={`${id}-colour`} checked={colour === key} onChange={() => setColour(key)} />
                  <span style={{ background: COLOURS[key].paper, borderColor: COLOURS[key].line }} aria-hidden="true" />
                  <span className="sr-only">{l.colours[key]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </section>

      <section className="calc-card logo-stage" aria-labelledby={`${id}-out`}>
        <h3 id={`${id}-out`}>{l.previewTitle}</h3>
        <EditorI18nProvider messages={{ ...en, preview }}>
          {Object.keys(artwork).length === FACES.length && (
            <BottleScene format={model.format} volume={model.volume} part="unit" artwork={artwork} offset={7} labelHeight={84} yaw={-18} pitch={0} zoom={100} />
          )}
        </EditorI18nProvider>
      </section>

      <div className="calc-foot">
        <p>{l.note}</p>
        <div className="ux-actions">
          <a className="ux-button ux-button-secondary" href={studioHref}>
            <span>{l.studio}</span>
          </a>
          <a className="ux-button ux-button-primary" href={quoteHref}>
            <span>{l.quote}</span>
            <i aria-hidden="true">→</i>
          </a>
        </div>
      </div>
    </div>
  );
}
