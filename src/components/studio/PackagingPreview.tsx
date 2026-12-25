"use client";

import dynamic from "next/dynamic";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { setPins, usePins } from "@/lib/studio/pins";
import Image from "next/image";
import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import sun from "@/assets/images/orzeta-sun.webp";
import grove from "@/assets/images/orzeta-grove.webp";
import organic from "@/assets/images/orzeta-organic.webp";
import oussoul from "@/assets/images/studio/oussoul.webp";
import { packModelFor } from "@/lib/studio/bottle-models";
import { clearLabelCheck } from "@/lib/studio/clear-label";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import { labelSize, layoutOf, loadImage, prepare, renderLabel, renderWrapFaces } from "@/lib/studio/layout";
import { pairFaces, readyTemplate, screenCopy, type BottleLabel } from "@/lib/studio/ready-label";
import { drawLabel, FACES, getArtworkLogo, getLabelReference, getPackaging, loadArtworkLogo, LABEL_SIZE, WRAP_PANEL_WIDTH } from "@/lib/studio/label-artwork";
import { checkPrint, printPdf, withBleed, type PrintReport } from "@/lib/studio/print-check";
import type { DesignContent, PackagePart, PanelFace } from "@/lib/studio/types";
import { PrintCheckDialog } from "./PrintCheck";

function Loading3d() {
  return <p className="p-6 text-sm text-mid">{useEditorText().preview.loading3d}</p>;
}

const BottleScene = dynamic(() => import("./BottleScene").then((module) => module.BottleScene), {
  ssr: false,
  loading: () => <Loading3d />,
});

class ModelPreviewBoundary extends Component<{ children: ReactNode; onShowArtwork: () => void; text: { failed: string; showFlat: string } }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid justify-items-start gap-3 p-6" role="alert">
        <p>{this.props.text.failed}</p>
        <button type="button" className="btn" onClick={this.props.onShowArtwork}>{this.props.text.showFlat}</button>
      </div>
    );
  }
}

/** The parts of the packaging; their names are in the editor catalog (preview.parts). */
export const PARTS: PackagePart[] = ["unit", "retail", "case"];
const PHOTOS = { sun, grove, organic, oussoul };
const WRAP: PanelFace[] = ["back", "front", "right"];
type PreviewView = "flat" | "3d" | "reference" | "photo";
/** Named camera positions: the model's turn that brings each side to the camera. */
const VIEWS: ["front" | "left" | "right" | "back" | "threeQuarter", number][] = [["front", 0], ["left", 90], ["right", -90], ["back", 180], ["threeQuarter", -35]];
type ProductTemplate = Parameters<typeof getPackaging>[0];
type ArtworkCanvases = Partial<Record<PanelFace, HTMLCanvasElement>>;

const FLAT_ZOOMS = [1, 1.25, 1.5, 2, 2.5, 3];
/** The next zoom step up or down. */
function step(zoom: number, direction: 1 | -1) {
  const index = FLAT_ZOOMS.findIndex((v) => v >= zoom - .01);
  return FLAT_ZOOMS[Math.max(0, Math.min(FLAT_ZOOMS.length - 1, (index < 0 ? FLAT_ZOOMS.length - 1 : index) + direction))]!;
}

/** A file name from a title: letters, digits and dashes. */
const fileNameOf = (title: string) => title.normalize("NFKD").replace(/[^w]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 60) || "label-artwork";

/** The largest canvas side the flat view draws on screen, to keep memory in check. */
const MAX_SCREEN_PX = 4096;
/** Downloads: long side in pixels, or a print resolution. */
const EXPORTS = [
  { id: "2k", label: "PNG · 2K", note: "2048 px", longSide: 2048 },
  { id: "4k", label: "PNG · 4K", note: "3840 px", longSide: 3840 },
  { id: "print", label: "", note: "", dpi: 300 },
] as const;

/**
 * The flat label with its own zoom: bigger buttons, 100% to fit, full screen and downloads. With `render`
 * (the unit label, drawn from its layout), the label is redrawn sharp at the size it is shown and exported
 * at 2K, 4K or 300 dpi. Without it, the preview images are shown as they are.
 */
function FlatArtwork({ sources, faces, render, labelMm, inspect, fileName = "label-artwork" }: {
  sources: ArtworkCanvases;
  faces: PanelFace[];
  render?: (pxPerMm: number) => Promise<HTMLCanvasElement>;
  labelMm?: { width: number; height: number };
  /** The print check of the unit label; with it, the print download opens the check first. */
  inspect?: () => Promise<PrintReport>;
  fileName?: string;
}) {
  const text = useEditorText();
  const t = text.preview;
  const { m } = useStudioI18n();
  const pins = usePins();
  // Comments pinned on the unit label, when the design's conversation is on the page.
  const pinnable = Boolean(render && labelMm);
  const shownPins = pinnable ? pins.pins.filter((pin) => pins.showResolved || !pin.resolved || pins.active === pin.id) : [];
  const [printing, setPrinting] = useState(false);
  const target = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [exportMenu, setExportMenu] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [shownPx, setShownPx] = useState(0);
  const sharp = Boolean(render && labelMm);
  const width = sharp ? Math.round(LABEL_SIZE * labelMm!.width / labelMm!.height)
    : faces.length > 1 ? WRAP_PANEL_WIDTH * faces.length : sources[faces[0]]?.width ?? LABEL_SIZE;

  // Preview images (boxes, cases, older designs).
  useEffect(() => {
    if (sharp) return;
    const canvas = target.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    canvas.width = width;
    canvas.height = LABEL_SIZE;
    context.clearRect(0, 0, width, LABEL_SIZE);
    faces.forEach((face, index) => {
      const panel = sources[face];
      if (panel) context.drawImage(panel, panel.width * index, 0);
    });
  }, [faces, sources, width, sharp]);

  // The unit label, redrawn for the pixels it covers on this screen at this zoom.
  useEffect(() => {
    const canvas = target.current;
    if (!render || !labelMm || !canvas) return;
    let current = true;
    const draw = () => {
      const shown = canvas.getBoundingClientRect().width || 416;
      const ratio = window.devicePixelRatio || 1;
      const pxPerMm = Math.min((shown * ratio) / labelMm.width, MAX_SCREEN_PX / Math.max(labelMm.width, labelMm.height));
      void render(pxPerMm).then((drawn) => {
        if (!current) return;
        canvas.width = drawn.width;
        canvas.height = drawn.height;
        canvas.getContext("2d")?.drawImage(drawn, 0, 0);
        setShownPx(drawn.width);
      });
    };
    // One redraw after typing, zooming or resizing settles.
    let timer = setTimeout(draw, 150);
    const observer = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(draw, 150); });
    observer.observe(canvas);
    return () => { current = false; clearTimeout(timer); observer.disconnect(); };
  }, [render, labelMm, zoom, fullscreen]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  // Ctrl + wheel zooms, like in other design tools; the plain wheel keeps scrolling.
  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      setZoom((z) => step(z, event.deltaY < 0 ? 1 : -1));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  function save(canvas: HTMLCanvasElement, name: string) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    }, "image/png");
  }

  async function download(id: (typeof EXPORTS)[number]["id"], checked = false) {
    setExportMenu(false);
    if (id === "print" && inspect && !checked) return setPrinting(true);
    if (!render || !labelMm) {
      if (target.current) save(target.current, "label-artwork.png");
      return;
    }
    const choice = EXPORTS.find((e) => e.id === id)!;
    const pxPerMm = "dpi" in choice ? choice.dpi / 25.4 : choice.longSide / Math.max(labelMm.width, labelMm.height);
    setExporting(choice.label || t.printLabel);
    try {
      const canvas = await render(pxPerMm);
      save(canvas, `${fileName}-${id}-${canvas.width}x${canvas.height}.png`);
    } finally {
      setExporting(null);
    }
  }

  /** The print PDF: the label at 300 dpi with its bleed, crop marks and trim box. */
  async function downloadPdf(dpi: 300 | 600) {
    if (!render || !labelMm) return;
    const pxPerMm = dpi / 25.4;
    const pdf = await printPdf(withBleed(await render(pxPerMm), pxPerMm), labelMm, fileName);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(pdf);
    link.download = `${fileName}-print-${dpi}dpi.pdf`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }

  const printSize = labelMm && { w: Math.round(labelMm.width * 300 / 25.4), h: Math.round(labelMm.height * 300 / 25.4) };

  return (
    <div ref={frame} className="studio-flat" data-zoomed={zoom > 1} data-fullscreen={fullscreen}>
      <div className="studio-flat-scroll">
        <div className="studio-pin-area" data-placing={(pinnable && pins.placing) || undefined}
          style={{ width: fullscreen ? `min(${zoom * 92}vw, ${zoom * 88}vh * ${width / LABEL_SIZE})` : `calc(min(100%, 26rem) * ${zoom})` }}
          onClick={(event) => {
            if (!pinnable || !pins.placing) return;
            const box = target.current!.getBoundingClientRect();
            const clamp = (n: number) => Math.min(1, Math.max(0, Math.round(n * 10000) / 10000));
            setPins({ pending: { x: clamp((event.clientX - box.left) / box.width), y: clamp((event.clientY - box.top) / box.height) }, placing: false });
          }}>
          <canvas className="studio-label-canvas" ref={target} width={width} height={LABEL_SIZE}
            style={{ width: "100%", maxWidth: "none", aspectRatio: `${width} / ${LABEL_SIZE}`, height: "auto" }}
            role="img" aria-label={faces.length > 1 ? t.wrapLabel : fmt(t.faceLabel, { face: faces[0]! })} />
          {shownPins.map((pin) => (
            <button key={pin.id} type="button" className="studio-pin" style={{ left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }}
              data-resolved={pin.resolved || undefined} data-active={pins.active === pin.id || undefined}
              onClick={(event) => { event.stopPropagation(); setPins({ active: pin.id }); }}
              title={pin.body} aria-label={fmt(m.thread.pinLabel, { n: pin.n, text: pin.body })}>{pin.n}</button>
          ))}
          {pinnable && pins.pending && (
            <span className="studio-pin" data-new style={{ left: `${pins.pending.x * 100}%`, top: `${pins.pending.y * 100}%` }} aria-hidden="true">
              {pins.pins.length + 1}
            </span>
          )}
        </div>
      </div>
      {exporting && <p className="studio-flat-busy" role="status">{fmt(t.preparing, { name: exporting })}</p>}
      <div className="studio-3d-tools" role="toolbar" aria-label={t.labelSize}>
        <button type="button" onClick={() => setZoom((z) => step(z, -1))} disabled={zoom <= FLAT_ZOOMS[0]!} aria-label={t.smaller} title={t.smaller}>−</button>
        <button type="button" className="studio-3d-zoom" onClick={() => setZoom(1)} title={sharp && shownPx ? fmt(t.back100Drawn, { px: shownPx }) : t.back100}>{Math.round(zoom * 100)}%</button>
        <button type="button" onClick={() => setZoom((z) => step(z, 1))} disabled={zoom >= FLAT_ZOOMS.at(-1)!} aria-label={t.bigger} title={t.biggerTitle}>+</button>
        <span className="studio-3d-sep" />
        {pinnable && pins.enabled && (
          <button type="button" onClick={() => setPins((s) => ({ placing: !s.placing, pending: null, active: null }))} aria-pressed={pins.placing}
            title={m.thread.pinTitle} aria-label={m.thread.pin}>📍</button>
        )}
        <button type="button" onClick={() => (fullscreen ? document.exitFullscreen() : frame.current?.requestFullscreen())?.catch(() => {})}
          title={fullscreen ? t.exitFullscreen : t.fullscreen} aria-label={fullscreen ? t.exitFullscreen : t.fullscreen}>{fullscreen ? "⤡" : "⤢"}</button>
        <button type="button" onClick={() => (sharp ? setExportMenu((v) => !v) : void download("2k"))} aria-expanded={sharp ? exportMenu : undefined}
          title={t.savePng} aria-label={t.saveImage} disabled={Boolean(exporting)}>⤓</button>
        {inspect && (
          <button type="button" className="studio-print-btn" onClick={() => { setExportMenu(false); setPrinting(true); }} title={text.printCheck.printButton}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z" /></svg>
            <span>{text.printCheck.printButton}</span>
          </button>
        )}
      </div>
      {exportMenu && (
        <div className="studio-export" role="menu" aria-label={t.downloadSize}>
          {EXPORTS.map((choice) => (
            <button key={choice.id} type="button" role="menuitem" onClick={() => void download(choice.id)}>
              <span>{choice.id === "print" && inspect ? text.printCheck.menu : choice.label || t.printLabel}</span>
              <span className="text-xs text-mid">{choice.id === "print" ? (inspect ? text.printCheck.menuNote : printSize ? `${printSize.w} × ${printSize.h} px` : "") : choice.note}</span>
            </button>
          ))}
        </div>
      )}
      {printing && inspect && (
        <PrintCheckDialog inspect={inspect} onPdf={downloadPdf} onPng={() => download("print", true)} onClose={() => setPrinting(false)} />
      )}
    </div>
  );
}

export function PackagingPreview({
  content, template: bottle, part, face, onFace, marketCode, initialView = "flat", initialYaw = -13, title,
}: {
  /** The angle the 3D view starts at: 0 faces the front, 90 the left side, -90 the right side. */
  initialYaw?: number;
  title?: string;
  content: DesignContent;
  template: ProductTemplate;
  part: PackagePart;
  face: PanelFace;
  onFace: (face: PanelFace) => void;
  marketCode?: string;
  initialView?: PreviewView;
}) {
  // An uploaded label is drawn at its own size, and stands in for OLIVED's own artwork and photos.
  const ready = part === "unit" ? content.artwork?.ready : undefined;
  const template = useMemo(() => readyTemplate(bottle, content), [bottle, content]);
  const text = useEditorText();
  const t = text.preview;
  const faceNames = text.editor.faces;
  const [view, setView] = useState<PreviewView>(initialView);
  // Pinning a comment happens on the flat label.
  const placing = usePins().placing;
  const [seenPlacing, setSeenPlacing] = useState(placing);
  if (placing !== seenPlacing) {
    setSeenPlacing(placing);
    if (placing && part === "unit") setView("flat");
  }
  const [yaw, setYaw] = useState(initialYaw);
  const [pitch, setPitch] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [showOriginal, setShowOriginal] = useState(initialView === "3d");
  const [artwork, setArtwork] = useState<ArtworkCanvases>({});
  const [labels, setLabels] = useState<BottleLabel[] | undefined>();
  const { slug, format, volume, line } = getPackaging(template);
  const logo = getArtworkLogo(content, line, slug);
  const ref = part === "unit" && !ready ? getLabelReference(line, marketCode) : null;
  const photoKey = line || slug;
  const photo = part === "unit" && !ready && Object.hasOwn(PHOTOS, photoKey) ? PHOTOS[photoKey as keyof typeof PHOTOS] : null;
  const activeView = (view === "reference" && !ref) || (view === "photo" && !photo) ? "flat" : view;
  const matchingReference = ref?.exact && format.startsWith("Marasca") && volume === 750;
  // Every pack but the Oussoul bottle has its own 3D model. The photo-based Sun bottle is
  // kept only to show the printed ORZETA Sun label on the 1 L Marasca.
  const pack = part === "unit" ? packModelFor(format, volume) : null;
  const hasOriginalArtwork = part === "unit" && !ready && line === "sun" && format.startsWith("Marasca") && volume === 1000;
  const showReference = hasOriginalArtwork && showOriginal;
  const modelKey = showReference ? "reference" : pack ? pack.url : "procedural";

  // The unit label's wrap is drawn from its element layout, exactly as in the editor. Designs that still
  // carry text panels from before the editor keep them until they are arranged in the editor.
  const legacyPanels = !content.artwork?.layout?.unit && Object.keys(content.artwork?.panels?.unit ?? {}).length > 0;
  // React Compiler memoizes both, so the flat view only redraws when the design or the template changes.
  const size = labelSize(template);
  // The unit label drawn from its layout at any resolution, for the sharp flat view and the downloads.
  const renderSharp = async (pxPerMm: number) => {
    const layout = layoutOf(content, template, line);
    return renderLabel(document.createElement("canvas"), content, layout, size, pxPerMm, await prepare(layout), "none");
  };
  // A clear label: the bottle shows through it, and text too close to its colour is hard to read.
  const clear = part === "unit" && !ready && !legacyPanels ? clearLabelCheck(layoutOf(content, template, line), size, format) : null;
  const inspectPrint = async () => {
    const layout = layoutOf(content, template, line);
    return checkPrint(content, layout, size, await prepare(layout));
  };
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => {
      void loadArtworkLogo(logo).then(async (image) => {
        const faces: ArtworkCanvases = Object.fromEntries(FACES.map((side) => [side, drawLabel(content, part, side, image, line)]));
        if (part === "unit" && !legacyPanels) Object.assign(faces, await renderWrapFaces(content, layoutOf(content, template, line), labelSize(template)));
        let own: BottleLabel[] | undefined;
        if (ready && part === "unit") {
          own = (await Promise.all(ready.files.map(async (file) => {
            const picture = await loadImage(file.src);
            return picture && { canvas: screenCopy(picture), widthMm: file.widthMm, heightMm: file.heightMm, back: file.place === "back" };
          }))).filter((label) => label !== null);
          const front = own.find((label) => !label.back);
          if (front && ready.files[0]!.place === "front") Object.assign(faces, pairFaces(front.canvas, own.find((label) => label.back)?.canvas));
        }
        if (!current) return;
        setLabels(own);
        setArtwork(faces);
      });
    }, 120);
    return () => { current = false; clearTimeout(timer); };
  }, [content, part, line, logo, template, legacyPanels, ready]);

  return (
    <section className="studio-preview card grid gap-4">
      <div>
        <h2 className="text-3xl">{title ?? (part === "unit" ? `${format} · ${volume} mL` : t.parts[part])}</h2>
        <div className="studio-segment mt-2 flex-wrap" aria-label={t.mode}>
          <button type="button" aria-pressed={activeView === "flat"} onClick={() => setView("flat")}>{t.flat}</button>
          <button type="button" aria-pressed={activeView === "3d"} onClick={() => setView("3d")}>{t.view3d}</button>
          {ref && <button type="button" aria-pressed={activeView === "reference"} onClick={() => setView("reference")}>{t.source}</button>}
          {photo && <button type="button" aria-pressed={activeView === "photo"} onClick={() => setView("photo")}>{t.photo}</button>}
        </div>
      </div>
      <div className="studio-stage studio-label-stage">
        {activeView === "flat" && (
          <FlatArtwork sources={artwork} faces={part === "unit" ? WRAP : [face]}
            render={part === "unit" && !legacyPanels ? renderSharp : undefined} labelMm={part === "unit" && !legacyPanels ? size : undefined}
            inspect={part === "unit" && !legacyPanels ? inspectPrint : undefined} fileName={fileNameOf(title ?? `${format}-${volume}ml`)} />
        )}
        {activeView === "3d" && (
          <ModelPreviewBoundary key={modelKey} onShowArtwork={() => setView("flat")} text={{ failed: t.failed3d, showFlat: t.showFlat }}>
          <BottleScene format={format} volume={volume} part={part} artwork={artwork} labels={labels}
            offset={content.artwork?.labelFit?.offset ?? 7} labelHeight={content.artwork?.labelFit?.height ?? 84}
            yaw={yaw} pitch={pitch} zoom={zoom} referenceModel={showReference} useOriginalArtwork={showReference}
            onRotate={(horizontal, vertical) => { setYaw(horizontal); setPitch(vertical); }}
            onZoom={setZoom} onReset={() => { setYaw(initialYaw); setPitch(0); setZoom(100); }} />
          </ModelPreviewBoundary>
        )}
        {activeView === "reference" && ref && (
          <Image src={ref.src} alt={t.sourceAlt} width={520} height={523} className="h-auto max-h-[460px] w-auto max-w-full object-contain" unoptimized />
        )}
        {activeView === "photo" && photo && (
          <Image src={photo} alt={t.photoAlt} className="h-auto max-h-[440px] w-auto max-w-full object-contain" />
        )}
      </div>
      {activeView === "flat" && part !== "unit" && (
        <div className="studio-segment flex-wrap" aria-label={t.face}>
          {FACES.map((side) => (
            <button key={side} type="button" aria-pressed={face === side} onClick={() => onFace(side)}>
              {faceNames[side] ?? side}
            </button>
          ))}
        </div>
      )}
      {activeView === "3d" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {hasOriginalArtwork && (
            <div className="studio-segment flex-wrap sm:col-span-2" aria-label={t.modelSource}>
              <button type="button" aria-pressed={showOriginal} onClick={() => setShowOriginal(true)}>{t.original}</button>
              <button type="button" aria-pressed={!showOriginal} onClick={() => setShowOriginal(false)}>{t.live}</button>
            </div>
          )}
          <div className="studio-segment flex-wrap sm:col-span-2" aria-label={t.cameras}>
              {VIEWS.map(([name, angle]) => (
                <button key={name} type="button" aria-pressed={yaw === angle && Math.abs(pitch) <= 1} onClick={() => { setYaw(angle); setPitch(0); }}>{t.views[name]}</button>
              ))}
              <button type="button" onClick={() => { setYaw(0); setPitch(90); }}>{t.views.top}</button>
              <button type="button" onClick={() => { setYaw(0); setPitch(-90); }}>{t.views.bottom}</button>
            </div>
        </div>
      )}
      <p className="text-xs text-mid">
        {activeView === "reference" && ref
          ? matchingReference
            ? t.noteMatching
            : fmt(t.noteBrand, { market: ref.market ? " · " + ref.market : "" })
          : activeView === "photo"
            ? t.notePhoto
            : activeView === "3d" && pack?.size && !showReference
              ? volume === pack.volume
                ? fmt(t.noteModel, { name: pack.name, volume })
                : fmt(t.noteScaled, { name: pack.name, model: pack.volume, volume })
              : t.noteConcept}
        {part === "case" && template.zones?.caseCount ? fmt(t.packCount, { n: template.zones.caseCount }) : ""}
      </p>
      {clear && (
        <p className="studio-clear-note" data-warn={clear.faint.length > 0} role={clear.faint.length ? "alert" : undefined}>
          {clear.faint.length > 0 && (
            <span className="studio-clear-swatches" aria-hidden="true">
              {clear.faint.map((c) => <i key={c} style={{ background: c }} />)}
              <i style={{ background: clear.colour }} />
            </span>
          )}
          {clear.faint.length
            ? fmt(t.clearWarn, { colours: clear.faint.join(", "), surface: t.clearSurfaces[clear.surface] })
            : fmt(t.clearNote, { surface: t.clearSurfaces[clear.surface] })}
        </p>
      )}
    </section>
  );
}

export function ReviewPreview({ content, template, marketCode }: { content: DesignContent; template: ProductTemplate; marketCode?: string }) {
  const t = useEditorText();
  const [part, setPart] = useState<PackagePart>("unit");
  const [face, setFace] = useState<PanelFace>("front");
  // Comments are pinned on the bottle label: asking to pin one brings it back.
  const placing = usePins().placing;
  const [seenPlacing, setSeenPlacing] = useState(placing);
  if (placing !== seenPlacing) {
    setSeenPlacing(placing);
    if (placing) setPart("unit");
  }

  return (
    <div className="grid content-start gap-3">
      {/* An uploaded label has no retail box or shipping case of its own. */}
      {!content.artwork?.ready && <div className="studio-segment flex-wrap" aria-label={t.editor.packagingComponent}>
        {PARTS.map((item) => (
          <button key={item} type="button" aria-pressed={part === item} onClick={() => { setPart(item); setFace("front"); }}>
            {t.preview.parts[item]}
          </button>
        ))}
      </div>}
      <PackagingPreview content={content} template={template} part={part} face={face} onFace={setFace} marketCode={marketCode} />
      {/* The print file of an uploaded label, for its company and the OLIVED team; a share link has none. */}
      {content.artwork?.ready?.files.filter((file) => file.name).map((file) => (
        <a key={file.place} className="btn btn-outline justify-self-start" href={file.original ?? file.src} download={file.name}>{t.ready.download}: {file.name}</a>
      ))}
    </div>
  );
}
