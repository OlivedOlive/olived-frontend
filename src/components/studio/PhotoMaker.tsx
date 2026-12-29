"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { PhotoAngle, PhotoFormat, PhotoScene, PhotoStudio } from "@/lib/studio/bottle-photo";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import type { getPackaging } from "@/lib/studio/label-artwork";
import type { DesignContent } from "@/lib/studio/types";

const SCENES: PhotoScene[] = ["white", "colour", "table", "kitchen", "shelf"];
const ANGLES: PhotoAngle[] = ["left", "front", "right"];
type FormatId = PhotoFormat["id"];
const FORMATS: { id: FormatId; ratio: string }[] = [{ id: "square", ratio: "1:1" }, { id: "post", ratio: "4:5" }, { id: "story", ratio: "9:16" }, { id: "wide", ratio: "16:9" }];

/** Pictures of the client's bottle for a shop or social media, made in the browser from the 3D bottle. */
export function PhotoMaker({ content, template, name }: { content: DesignContent; template: Parameters<typeof getPackaging>[0]; name: string }) {
  const k = useEditorText().kit;
  const [scene, setScene] = useState<PhotoScene>("table");
  const [format, setFormat] = useState<FormatId>("square");
  const [angle, setAngle] = useState<PhotoAngle>("front");
  const [state, setState] = useState<"making" | "ready" | "failed">("making");
  const studio = useRef<Promise<{ studio: PhotoStudio; formats: readonly PhotoFormat[] }> | null>(null);
  const stage = useRef<HTMLDivElement>(null);

  // One studio (and one bottle) for the whole visit.
  useEffect(() => {
    const opened = (async () => {
      const [{ packOf }, { PhotoStudio: Studio, PHOTO_FORMATS }] = await Promise.all([import("@/lib/studio/bottle-pack"), import("@/lib/studio/bottle-photo")]);
      return { studio: new Studio(await packOf(content, template), content.colors.primary), formats: PHOTO_FORMATS };
    })();
    studio.current = opened;
    return () => {
      studio.current = null;
      opened.then((open) => open.studio.dispose()).catch(() => {});
    };
  }, [content, template]);

  /** Draws the chosen picture at its full size or smaller. */
  async function take(scale: number) {
    const open = await studio.current;
    if (!open) return null;
    return open.studio.take({ scene, angle, format: open.formats.find((one) => one.id === format)!, scale });
  }

  useEffect(() => {
    let live = true;
    void (async () => {
      setState("making");
      try {
        const picture = await take(.5);
        if (!live || !picture) return;
        stage.current?.replaceChildren(picture);
        setState("ready");
      } catch {
        if (live) setState("failed");
      }
    })();
    return () => { live = false; };
  }, [scene, format, angle, content, template]); // eslint-disable-line react-hooks/exhaustive-deps

  async function download(type: "jpeg" | "png") {
    setState("making");
    try {
      const picture = await take(1);
      const blob = await new Promise<Blob | null>((resolve) => (picture ? picture.toBlob(resolve, `image/${type}`, .93) : resolve(null)));
      if (!blob) throw new Error("No picture");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${name.normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 50) || "bottle"}-${scene}-${format}.${type === "jpeg" ? "jpg" : "png"}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      setState("ready");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="wk-photos">
      <div className="wk-photo-stage" data-format={format} aria-busy={state === "making"}>
        <div ref={stage} role="img" aria-label={fmt(k.photosAlt, { scene: k.scenes[scene]! })} />
        {state === "making" && <p role="status"><span className="studio-spinner" aria-hidden="true" />{k.photosMaking}</p>}
        {state === "failed" && <p role="alert">{k.photosFailed}</p>}
      </div>
      <div className="wk-photo-tools card">
        <section>
          <h2>{k.photosPlace}</h2>
          <div className="wk-scenes" role="group" aria-label={k.photosPlace}>
            {SCENES.map((one) => (
              <button key={one} type="button" aria-pressed={scene === one} onClick={() => setScene(one)}>
                {one === "white" || one === "colour"
                  ? <span aria-hidden="true" style={{ background: one === "white" ? "#fff" : content.colors.primary }} />
                  : <Image src={`/studio/photos/${one}-small.webp`} alt="" width={120} height={120} unoptimized />}
                {k.scenes[one]}
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2>{k.photosSize}</h2>
          <div className="wk-shapes" role="group" aria-label={k.photosSize}>
            {FORMATS.map(({ id, ratio }) => (
              <button key={id} type="button" aria-pressed={format === id} onClick={() => setFormat(id)}>
                <i aria-hidden="true" style={{ aspectRatio: ratio.replace(":", "/") }} data-tall={id === "story" || id === "post" || undefined} />
                <strong>{k.formats[id]}</strong><span dir="ltr">{ratio}</span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2>{k.photosAngle}</h2>
          <div className="studio-segment" role="group" aria-label={k.photosAngle}>
            {ANGLES.map((one) => <button key={one} type="button" aria-pressed={angle === one} onClick={() => setAngle(one)}>{k.angles[one]}</button>)}
          </div>
        </section>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" disabled={state !== "ready"} onClick={() => download("jpeg")}>{k.photosJpg}</button>
          <button type="button" className="btn btn-outline" disabled={state !== "ready"} onClick={() => download("png")}>{k.photosPng}</button>
        </div>
        <p className="text-xs text-mid">{k.photosNote}</p>
      </div>
    </div>
  );
}
