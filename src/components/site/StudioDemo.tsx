"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useDeferredValue, useEffect, useId, useRef, useState } from "react";
import bottle from "@/assets/images/site/studio-bottle.webp";
import type { SiteCopy } from "@/content/copy";
import { packLabel, PREVIEW_PACKS } from "@/lib/studio/bottle-models";
import type { EditorMessages } from "@/lib/studio/i18n/editor/en";
import { LABEL_COLOURS, type LabelColour } from "@/lib/studio/label-colours";

const Stage = dynamic(() => import("./StudioDemoStage").then((m) => m.StudioDemoStage), { ssr: false });

const PACKS = (["marasca-750", "dorica-750", "tin-1000", "pet-1000"] as const).map((id) => PREVIEW_PACKS.find((p) => p.id === id)!);

/**
 * The Studio in one glance: the visitor types a brand name, picks a colour and a pack, and sees the label flat and on
 * the 3D pack. The 3D part loads only when the section comes near the screen; until then a picture of the bottle stands there.
 */
export function StudioDemo({ l, materials, preview }: { l: SiteCopy["logoPreview"]; materials: { pet: string; tin: string }; preview: EditorMessages["preview"] }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [brand, setBrand] = useState("");
  const [colour, setColour] = useState<LabelColour>("green");
  const [pack, setPack] = useState<(typeof PACKS)[number]>(PACKS[0]!);
  const name = useDeferredValue(brand);

  useEffect(() => {
    // A visitor who saves data gets the 3D part with the first touch of the controls.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const watch = new IntersectionObserver(([entry]) => entry!.isIntersecting && setNear(true), { rootMargin: "300px" });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <div className="demo" ref={box} role="group" aria-label={l.previewTitle} onFocus={() => setNear(true)} onPointerDown={() => setNear(true)}>
      <div className={`demo-stage${ready ? " is-ready" : ""}`}>
        <Image className="demo-poster" src={bottle} alt="" sizes="(max-width: 900px) 100vw, 40vw" />
        {near && (
          <Stage colour={colour} brand={name.trim() || l.brandPlaceholder} product={l.productDefault} pack={pack} preview={preview} onReady={() => setReady(true)} />
        )}
      </div>
      <div className="demo-bar">
        <div className="demo-field">
          <label htmlFor={`${id}-brand`}>{l.brand}</label>
          <input id={`${id}-brand`} maxLength={32} autoComplete="off" placeholder={l.brandPlaceholder} value={brand} onChange={(e) => setBrand(e.target.value)} />
        </div>
        <fieldset className="demo-field tool-swatches">
          <legend>{l.colour}</legend>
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
        <fieldset className="demo-field demo-packs">
          <legend>{l.bottle}</legend>
          <div>
            {PACKS.map((p) => {
              const [kind, size] = packLabel(p, materials).split(" · ");
              return (
              <label key={p.id}>
                <input type="radio" name={`${id}-pack`} checked={pack.id === p.id} onChange={() => setPack(p)} />
                <span><span>{kind} · <bdi>{size}</bdi></span></span>
              </label>
              );
            })}
          </div>
        </fieldset>
        <p className="demo-note">{l.note}</p>
      </div>
    </div>
  );
}
