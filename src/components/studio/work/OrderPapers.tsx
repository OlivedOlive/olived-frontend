"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import type { OrderPaper } from "@/lib/studio/types";

/** What the papers belong to: a label order or a website request. */
export type PaperTarget = `label/${string}` | `request/${string}`;

/** The papers of an order: the client downloads them, an OLIVED admin can also remove one. */
export function OrderPapers({ documents, target, admin }: { documents: OrderPaper[]; target: PaperTarget; admin: boolean }) {
  const { m, locale } = useStudioI18n();
  const w = m.work;
  const router = useRouter();
  const [error, setError] = useState("");
  const size = (bytes: number) =>
    new Intl.NumberFormat(intlLocale(locale), { style: "unit", unit: bytes < 1e6 ? "kilobyte" : "megabyte", maximumFractionDigits: bytes < 1e6 ? 0 : 1 }).format(Math.max(1, bytes / (bytes < 1e6 ? 1e3 : 1e6)));

  async function remove(id: string, name: string) {
    if (!window.confirm(fmt(w.documentRemoveAsk, { name }))) return;
    const result = await postJson(`/admin/tracks/${target}/documents/${id}/delete`);
    if (!result.ok) return setError(result.error);
    setError("");
    router.refresh();
  }

  return (
    <div className="wk-papers">
      <strong>{w.documents}</strong>
      {documents.length === 0 ? <p className="text-sm text-mid">{w.documentsNone}</p> : (
        <ul>
          {documents.map((d) => (
            <li key={d.id}>
              <a href={`/api/studio/orders/documents/${d.id}`} download={d.name}>{d.name}</a>
              <span>
                {size(d.sizeBytes)}
                {admin && <button type="button" data-option="admin-orders" aria-label={`${w.documentRemove}: ${d.name}`} onClick={() => remove(d.id, d.name)}>{w.documentRemove}</button>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}

/** An OLIVED admin adds an invoice, an analysis or a shipping paper to an order. */
export function AddOrderPaper({ target }: { target: PaperTarget }) {
  const { m } = useStudioI18n();
  const w = m.work;
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function add(file: File) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/studio/admin/tracks/${target}/documents`, {
        method: "POST", headers: { "Content-Type": file.type, "X-File-Name": encodeURIComponent(file.name) }, body: file,
      });
      if (res.ok) router.refresh();
      else setError((await res.json().catch(() => ({}))).error ?? w.documentHint);
    } catch {
      setError(w.documentHint);
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <input ref={input} type="file" hidden accept="application/pdf,image/png,image/jpeg" aria-label={w.documentAdd} onChange={(e) => { const file = e.target.files?.[0]; if (file) void add(file); }} />
      <button type="button" className="btn btn-outline min-h-9 px-4 text-sm" disabled={busy} onClick={() => input.current?.click()}>{busy ? w.documentAdding : w.documentAdd}</button>
      <span className="text-xs text-mid">{w.documentHint}</span>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
