"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cartonFaceCanvas, cartonNet, cartonNetCanvas, cartonSizeOf, loadCartonArt } from "@/lib/studio/carton";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import type { getPackaging } from "@/lib/studio/label-artwork";
import { printPdf } from "@/lib/studio/print-check";
import type { Carton, DesignContent } from "@/lib/studio/types";

const CartonScene = dynamic(() => import("./CartonScene").then((module) => module.CartonScene), { ssr: false });

type Drawn = { faces: Record<"front" | "side" | "top", HTMLCanvasElement>; size: ReturnType<typeof cartonSizeOf> };

/** The shipping carton in 3D and flat, with its files for the carton maker. */
export function CartonView({ carton, content, template, title, downloads = false }: {
  carton: Carton; content: DesignContent; template: Parameters<typeof getPackaging>[0]; title: string; downloads?: boolean;
}) {
  const t = useEditorText();
  const k = t.kit;
  const [view, setView] = useState<"3d" | "flat">("3d");
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  const [busy, setBusy] = useState(false);
  const flat = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    // A short wait, so typing does not redraw the carton at every letter.
    const timer = setTimeout(async () => {
      const drawing = { carton, content, template, logo: await loadCartonArt(carton) };
      if (!live) return;
      if (view === "flat") {
        const { canvas } = cartonNetCanvas(drawing, false);
        flat.current?.replaceChildren(canvas);
      } else {
        setDrawn({ faces: { front: cartonFaceCanvas("front", drawing), side: cartonFaceCanvas("side", drawing), top: cartonFaceCanvas("top", drawing) }, size: cartonSizeOf(carton, template) });
      }
    }, 120);
    return () => { live = false; clearTimeout(timer); };
  }, [carton, content, template, view]);

  async function download(kind: "pdf" | "png") {
    setBusy(true);
    try {
      const { canvas, net } = cartonNetCanvas({ carton, content, template, logo: await loadCartonArt(carton) }, true);
      const name = `${title.normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 60) || "design"}-carton`;
      const blob = kind === "pdf" ? await printPdf(canvas, net, name, 0) : await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${name}.${kind}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    } finally {
      setBusy(false);
    }
  }

  const size = cartonSizeOf(carton, template);
  const net = cartonNet(size);
  return (
    <div className="wk-carton-view">
      <div className="wk-carton-bar">
        <div className="studio-segment" role="group" aria-label={k.carton}>
          <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>{k.view3d}</button>
          <button type="button" aria-pressed={view === "flat"} onClick={() => setView("flat")}>{k.viewFlat}</button>
        </div>
        <span className="text-sm text-mid" dir="ltr">
          {view === "flat" ? `${Math.round(net.width)} × ${Math.round(net.height)} mm` : `${size.length} × ${size.width} × ${size.height} mm`}
        </span>
      </div>
      {view === "flat"
        ? <div ref={flat} className="wk-carton-flat" role="img" aria-label={`${k.cartonTitle}: ${k.viewFlat}`} />
        : drawn ? <CartonScene faces={drawn.faces} size={drawn.size} label={k.cartonAlt} failed={t.preview.failed3d} /> : <div className="wk-carton-stage" />}
      <p className="text-xs text-mid">{view === "flat" ? k.cartonFlatNote : k.cartonDrag}</p>
      {downloads && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" disabled={busy} onClick={() => download("pdf")}>{k.cartonPdf}</button>
          <button type="button" className="btn btn-outline" disabled={busy} onClick={() => download("png")}>{k.cartonPng}</button>
        </div>
      )}
    </div>
  );
}
