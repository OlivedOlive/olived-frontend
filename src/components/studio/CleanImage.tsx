"use client";

import { useEffect, useRef, useState } from "react";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { withoutBackground } from "@/lib/remove-background";

/** A logo before and after its plain background is taken away. The first file stays in the library as it was. */
export function CleanImage({ url, name, onSave, onClose }: {
  url: string;
  name: string;
  /** Saves the transparent picture as a new file; false when that failed. */
  onSave: (file: Blob, name: string) => Promise<boolean>;
  onClose: () => void;
}) {
  const t = useEditorText().library;
  const box = useRef<HTMLDivElement>(null);
  const [inside, setInside] = useState(false);
  const [result, setResult] = useState<{ canvas: HTMLCanvasElement; preview: string } | "none" | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    const image = new Image();
    image.src = url;
    image.decode().then(() => {
      if (!live) return;
      const canvas = withoutBackground(image, inside);
      setResult(canvas ? { canvas, preview: canvas.toDataURL("image/png") } : "none");
    }).catch(() => live && setResult("none"));
    return () => { live = false; };
  }, [url, inside]);

  useEffect(() => { box.current?.scrollIntoView({ block: "nearest" }); }, [result]);

  async function save() {
    if (!result || result === "none") return;
    setBusy(true);
    const file = await new Promise<Blob | null>((resolve) => result.canvas.toBlob(resolve, "image/png"));
    if (file && (await onSave(file, `${name.replace(/\.[a-z0-9]+$/i, "").slice(0, 120)}-transparent.png`))) onClose();
    else setBusy(false);
  }

  return (
    <div ref={box} className="studio-clean" role="group" aria-label={t.clean}>
      <strong>{t.clean}</strong>
      {result === "none" ? <p role="status" className="text-sm">{t.cleanNone}</p> : (
        <>
          <div className="studio-clean-pair">
            {([[t.before, url], [t.after, result?.preview]] as const).map(([label, src]) => (
              <figure key={label}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a private file of the company, or a picture made here */}
                <span className="studio-asset">{src ? <img src={src} alt="" /> : <span className="studio-spinner" aria-hidden="true" />}</span>
                <figcaption>{label}</figcaption>
              </figure>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={inside} disabled={busy} onChange={(e) => setInside(e.target.checked)} />
            {t.cleanInside}
          </label>
        </>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="btn btn-outline" onClick={onClose} disabled={busy}>{t.close}</button>
        {result !== "none" && <button type="button" className="btn" onClick={() => void save()} disabled={busy || !result}>{busy ? t.uploading : t.cleanSave}</button>}
      </div>
    </div>
  );
}
