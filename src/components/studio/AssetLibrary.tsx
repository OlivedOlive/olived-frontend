"use client";

import { CleanImage } from "@/components/studio/CleanImage";
import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { useEffect, useRef, useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";

type Asset = { id: string; name: string; mimeType: string; sizeBytes: number; url: string };

/** OLIVED's own brand marks, shipped with the Studio; their names are in the editor catalog. */
export const BRAND_MARKS = [
  { key: "sunMark", url: "/studio/labels/mark-sun.png" },
  { key: "groveMark", url: "/studio/labels/mark-grove.png" },
] as const;

const TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * The company's logos and images, stored on the Studio server and reused across its designs.
 * Uploading adds a file to the library; choosing one hands its address to the label.
 */
export function AssetLibrary({ onPick, onClose, extra = [] }: { onPick: (url: string, name: string) => void; onClose: () => void; extra?: { name: string; url: string }[] }) {
  const { m } = useStudioI18n();
  const t = useEditorText().library;
  const [assets, setAssets] = useState<Asset[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [cleaning, setCleaning] = useState<Asset | null>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    fetch("/api/studio/assets")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { assets: Asset[] }) => current && setAssets(data.assets))
      .catch(() => current && (setAssets([]), setMessage(t.loadFailed)));
    dialog.current?.focus();
    return () => { current = false; };
  }, [t.loadFailed]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMessage("");
    for (const file of Array.from(files)) {
      if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
        setMessage(fmt(t.badFile, { name: file.name }));
        continue;
      }
      await send(file, file.name);
    }
    setBusy(false);
  }

  /** Adds one file to the library; false, with a message, when it was refused. */
  async function send(file: Blob, name: string) {
    if (file.size > MAX_BYTES) {
      setMessage(fmt(t.badFile, { name }));
      return false;
    }
    try {
      const res = await fetch("/api/studio/assets", {
        method: "POST",
        headers: { "Content-Type": file.type, "X-File-Name": encodeURIComponent(name) },
        body: file,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(`${name}: ${data.error ?? t.uploadFailed}`);
        return false;
      }
      setAssets((list) => [data.asset as Asset, ...(list ?? [])]);
      return true;
    } catch {
      setMessage(m.common.networkError);
      return false;
    }
  }

  async function remove(asset: Asset) {
    if (!(await confirmDialog(fmt(t.deleteConfirm, { name: asset.name }), { confirmLabel: m.designs.delete, danger: true }))) return;
    const result = await postJson(`/assets/${asset.id}/delete`);
    if (result.ok) setAssets((list) => list?.filter((item) => item.id !== asset.id) ?? null);
    else setMessage(result.error);
  }

  const tiles = [...extra, ...BRAND_MARKS.map((mark) => ({ name: t[mark.key], url: mark.url }))];

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#141a10]/50 p-4" onClick={onClose}>
      <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.dialog}
        className="card grid max-h-[85vh] w-full max-w-2xl gap-4 overflow-auto outline-none"
        onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === "Escape" && onClose()}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl">{t.title}</h2>
          <button type="button" className="btn btn-outline" onClick={onClose}>{t.close}</button>
        </div>
        <label className="grid cursor-pointer justify-items-center gap-1 rounded-xl border-2 border-dashed border-line p-5 text-center text-sm hover:bg-sand/60"
          onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void upload(e.dataTransfer.files); }}>
          <span className="font-semibold">{busy ? t.uploading : t.upload}</span>
          <span className="text-mid">{t.uploadHint}</span>
          <input type="file" className="sr-only" multiple accept={TYPES.join(",")} disabled={busy}
            onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
        </label>
        {message && <p role="status" className="text-sm text-danger">{message}</p>}
        {cleaning && <CleanImage key={cleaning.id} url={cleaning.url} name={cleaning.name} onSave={send} onClose={() => setCleaning(null)} />}
        <h3 className="text-sm font-semibold">{t.yours}</h3>
        {assets === null ? <p className="text-sm text-mid">{m.common.loading}</p> : assets.length === 0 ? (
          <p className="text-sm text-mid">{t.empty}</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {assets.map((asset) => (
              <li key={asset.id} className="grid gap-1">
                <button type="button" className="studio-asset" onClick={() => onPick(asset.url, asset.name)} title={fmt(t.use, { name: asset.name })}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a private file of the company, not optimisable */}
                  <img src={asset.url} alt="" />
                </button>
                <span className="truncate text-xs" title={asset.name}>{asset.name}</span>
                {asset.mimeType !== "image/svg+xml" && (
                  <button type="button" className="justify-self-start text-start text-xs underline" onClick={() => setCleaning(asset)}>{t.clean}</button>
                )}
                <button type="button" className="justify-self-start text-xs text-danger underline" onClick={() => void remove(asset)}>{t.delete}</button>
              </li>
            ))}
          </ul>
        )}
        <h3 className="text-sm font-semibold">{t.marks}</h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map((tile) => (
            <li key={tile.url} className="grid gap-1">
              <button type="button" className="studio-asset" onClick={() => onPick(tile.url, tile.name)} title={fmt(t.use, { name: tile.name })}>
                {/* eslint-disable-next-line @next/next/no-img-element -- drawn on the label canvas at print size */}
                <img src={tile.url} alt="" />
              </button>
              <span className="truncate text-xs">{tile.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
