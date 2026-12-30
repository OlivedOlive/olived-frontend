"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import type { SiteCopy } from "@/content/copy";
import { packLabel, PREVIEW_PACKS, type PreviewPackId } from "@/lib/studio/bottle-models";
import en, { type EditorMessages } from "@/lib/studio/i18n/editor/en";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import { withoutBackground } from "@/lib/remove-background";
import { FACES } from "@/lib/studio/label-artwork";
import { LABEL_COLOURS, type LabelColour } from "@/lib/studio/label-colours";
import { drawFaces } from "@/lib/studio/logo-label";
import type { PanelFace } from "@/lib/studio/types";

const BottleScene = dynamic(() => import("@/components/studio/BottleScene").then((m) => m.BottleScene), {
  ssr: false,
  loading: () => <div className="studio-model-canvas" aria-hidden="true" />,
});

const TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;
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
  /** The logo without its plain background: null when it has none, and the reader's choice to use it. */
  const [clear, setClear] = useState<HTMLImageElement | null>(null);
  const [useClear, setUseClear] = useState(true);
  const shown = useClear && clear ? clear : logo;
  const [brand, setBrand] = useState("");
  const [product, setProduct] = useState(l.productDefault);
  const [bottle, setBottle] = useState<PreviewPackId>("marasca-750");
  const [colour, setColour] = useState<LabelColour>("cream");
  const [artwork, setArtwork] = useState<Partial<Record<PanelFace, HTMLCanvasElement>>>({});
  const model = PREVIEW_PACKS.find((b) => b.id === bottle)!;

  useEffect(() => {
    // Fonts first, so the label is not drawn in a fallback face.
    let live = true;
    void document.fonts.ready.then(() => {
      if (live) setArtwork(drawFaces(colour, shown, brand || l.brandPlaceholder, product, model.volume, model.format));
    });
    return () => {
      live = false;
    };
  }, [colour, shown, brand, product, model.volume, model.format, l.brandPlaceholder]);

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
    setClear(null);
    const canvas = withoutBackground(img, false);
    if (!canvas) return;
    const cleared = new Image();
    cleared.src = canvas.toDataURL("image/png");
    await cleared.decode().then(() => setClear(cleared), () => {});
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
          {clear && (
            <label className="logo-clear">
              <input type="checkbox" checked={useClear} onChange={(e) => setUseClear(e.target.checked)} /> {l.clean}
            </label>
          )}
          {logo && (
            <button type="button" className="tool-link" onClick={() => { setLogo(null); setLogoUrl(null); setClear(null); }}>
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
              {(Object.keys(LABEL_COLOURS) as LabelColour[]).map((key) => (
                <label key={key} title={l.colours[key]}>
                  <input type="radio" name={`${id}-colour`} checked={colour === key} onChange={() => setColour(key)} />
                  <span style={{ background: LABEL_COLOURS[key].paper, borderColor: LABEL_COLOURS[key].line }} aria-hidden="true" />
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
