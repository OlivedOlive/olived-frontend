"use client";

import { useEffect, useRef, useState } from "react";
import { BottleScene } from "@/components/studio/BottleScene";
import en, { type EditorMessages } from "@/lib/studio/i18n/editor/en";
import { EditorI18nProvider } from "@/lib/studio/i18n/editor-client";
import type { LabelColour } from "@/lib/studio/label-colours";
import { drawFaces } from "@/lib/studio/logo-label";
import type { PanelFace } from "@/lib/studio/types";

/** The heavy half of StudioDemo: the label drawn flat, and the same label on the 3D pack. */
export function StudioDemoStage({ colour, brand, product, pack, preview, onReady }: {
  colour: LabelColour;
  brand: string;
  product: string;
  pack: { id: string; format: string; volume: number };
  preview: EditorMessages["preview"];
  onReady: () => void;
}) {
  const [artwork, setArtwork] = useState<Partial<Record<PanelFace, HTMLCanvasElement>> | null>(null);
  const flat = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let live = true;
    void document.fonts.ready.then(() => {
      if (!live) return;
      const faces = drawFaces(colour, null, brand, product, pack.volume, pack.format);
      setArtwork(faces);
      const [from, to] = [faces.front!, flat.current!];
      to.width = from.width;
      to.height = from.height;
      to.getContext("2d")?.drawImage(from, 0, 0);
    });
    return () => {
      live = false;
    };
  }, [colour, brand, product, pack]);

  // The picture of the bottle leaves once the 3D one, whose model arrives a moment later, can stand in its place.
  const drawn = artwork !== null;
  useEffect(() => {
    if (!drawn) return;
    const timer = window.setTimeout(onReady, 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawn]);

  return (
    <>
      <canvas ref={flat} className="demo-flat" aria-hidden="true" />
      <EditorI18nProvider messages={{ ...en, preview }}>
        {artwork && <BottleScene plain format={pack.format} volume={pack.volume} part="unit" artwork={artwork} offset={7} labelHeight={84} yaw={-18} pitch={0} zoom={pack.format.startsWith("Dorica") ? 108 : 122} />}
      </EditorI18nProvider>
    </>
  );
}
