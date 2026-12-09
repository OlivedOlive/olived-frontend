"use client";

import { confirmDialog } from "@/components/studio/ConfirmDialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale, plur } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import type { DesignShare, DesignStatus, Product } from "@/lib/studio/types";

const DAYS = [7, 30, 90] as const;

const icon = {
  history: <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" />,
  share: <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />,
  order: <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6M9 20h.01M17 20h.01" />,
  size: <path d="M9 3h6v3l2 3v11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V9l2-3V3zM3 13v6M3 13l-1.5 1.5M3 13l1.5 1.5M21 7v10" />,
};

function Icon({ name }: { name: keyof typeof icon }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{icon[name]}</svg>;
}

/** History, Share, Other size and Order, in the header of a design. */
export function DesignTools({ designId, status, productSlug, templateId }: { designId: string; status: DesignStatus; productSlug?: string; templateId?: string }) {
  const { m } = useStudioI18n();
  const w = m.work;
  const [sharing, setSharing] = useState(false);
  const [sizing, setSizing] = useState(false);
  return (
    <div className="wk-tools">
      <Link href={`/studio/designs/${designId}/history`} className="wk-tool"><Icon name="history" />{w.history}</Link>
      <button type="button" className="wk-tool" onClick={() => setSharing(true)} aria-haspopup="dialog"><Icon name="share" />{w.share}</button>
      {productSlug && templateId && (
        <button type="button" className="wk-tool" onClick={() => setSizing(true)} aria-haspopup="dialog"><Icon name="size" />{w.otherSize}</button>
      )}
      {sizing && productSlug && templateId && (
        <SizeDialog designId={designId} productSlug={productSlug} templateId={templateId} onClose={() => setSizing(false)} />
      )}
      {status === "APPROVED" && (
        <Link href={`/studio/designs/${designId}/order`} className="wk-tool wk-tool-main"><Icon name="order" />{w.order}</Link>
      )}
      {sharing && <ShareDialog designId={designId} onClose={() => setSharing(false)} />}
    </div>
  );
}

function ShareDialog({ designId, onClose }: { designId: string; onClose: () => void }) {
  const { m, locale } = useStudioI18n();
  const w = m.work;
  const dialog = useRef<HTMLDialogElement>(null);
  const [shares, setShares] = useState<DesignShare[] | null>(null);
  const [days, setDays] = useState<(typeof DAYS)[number]>(30);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    let live = true;
    fetch(`/api/studio/designs/${designId}/shares`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { shares: DesignShare[] }) => { if (live) setShares(data.shares); })
      .catch(() => { if (live) { setShares([]); setError(m.common.genericError); } });
    return () => { live = false; };
  }, [designId, m.common.genericError]);

  const linkOf = (token: string) => `${window.location.origin}/studio/share/${token}`;
  const date = (value: string) => new Date(value).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" });

  async function create() {
    setBusy(true);
    setError("");
    const result = await postJson<{ share: DesignShare }>(`/designs/${designId}/shares`, { days });
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setShares((list) => [result.data.share, ...(list ?? [])]);
    await copy(result.data.share.token);
  }

  async function copy(token: string) {
    try {
      await navigator.clipboard.writeText(linkOf(token));
      setCopied(token);
      setTimeout(() => setCopied((c) => (c === token ? "" : c)), 2000);
    } catch {
      window.prompt(w.copyLink, linkOf(token));
    }
  }

  async function turnOff(share: DesignShare) {
    if (!(await confirmDialog(w.turnOffConfirm, { confirmLabel: w.turnOff, danger: true }))) return;
    const result = await postJson(`/designs/${designId}/shares/${share.id}/revoke`);
    if (!result.ok) return setError(result.error);
    setShares((list) => (list ?? []).filter((s) => s.id !== share.id));
  }

  return (
    <dialog ref={dialog} className="wk-dialog" onClose={onClose} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} aria-labelledby="wk-share-title">
      <div className="wk-dialog-body">
        <div className="wk-dialog-head">
          <h2 id="wk-share-title">{w.shareTitle}</h2>
          <button type="button" className="wk-x" onClick={() => dialog.current?.close()} aria-label={w.close}>×</button>
        </div>
        <p className="text-sm text-mid">{w.shareLead}</p>

        <div className="wk-share-new">
          <span className="text-sm">{w.shareFor}</span>
          <div className="studio-segment" role="group" aria-label={w.shareFor}>
            {DAYS.map((d) => (
              <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{plur(locale, w.days, d, { n: d })}</button>
            ))}
          </div>
          <button type="button" className="btn" onClick={create} disabled={busy}>{busy ? w.creating : w.createLink}</button>
        </div>
        {error && <p role="alert" className="studio-auth-alert">{error}</p>}

        <h3 className="wk-sub">{w.activeLinks}</h3>
        {shares === null ? (
          <p className="text-sm text-mid"><span className="studio-spinner" aria-hidden="true" /></p>
        ) : shares.length === 0 ? (
          <p className="text-sm text-mid">{w.noLinks}</p>
        ) : (
          <ul className="wk-links">
            {shares.map((s) => (
              <li key={s.id}>
                <input readOnly value={linkOf(s.token)} onFocus={(e) => e.currentTarget.select()} aria-label={w.copyLink} dir="ltr" />
                <span className="wk-link-meta">
                  {fmt(w.expires, { date: date(s.expiresAt) })} · {plur(locale, w.views, s.views, { n: s.views })} · {fmt(w.by, { name: s.createdBy.name })}
                </span>
                <span className="wk-link-actions">
                  <button type="button" className="btn btn-outline min-h-9 px-3 text-sm" onClick={() => copy(s.token)}>{copied === s.token ? w.copied : w.copyLink}</button>
                  <button type="button" className="btn btn-outline min-h-9 px-3 text-sm text-danger" onClick={() => turnOff(s)}>{w.turnOff}</button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}

/** Makes a new draft of the design for another bottle of the same product, scaled to its label. */
function SizeDialog({ designId, productSlug, templateId, onClose }: { designId: string; productSlug: string; templateId: string; onClose: () => void }) {
  const { m } = useStudioI18n();
  const w = m.work;
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [options, setOptions] = useState<{ id: string; name: string; width: number; height: number; approx: boolean }[] | null>(null);
  const [chosen, setChosen] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    let live = true;
    fetch("/api/studio/catalog/products", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { products: Product[] }) => {
        if (!live) return;
        const product = data.products.find((p) => p.slug === productSlug);
        const list = (product?.variants ?? []).flatMap((variant) => variant.templates
          .filter((template) => template.id !== templateId)
          .map((template) => ({
            id: template.id, name: variant.name, width: Number(template.widthMm), height: Number(template.heightMm),
            approx: template.zones?.geometry === "illustrative",
          })));
        setOptions(list);
        setChosen(list[0]?.id ?? "");
      })
      .catch(() => { if (live) { setOptions([]); setError(m.common.genericError); } });
    return () => { live = false; };
  }, [productSlug, templateId, m.common.genericError]);

  async function create() {
    setBusy(true);
    setError("");
    const result = await postJson<{ design: { id: string } }>(`/designs/${designId}/copy`, { templateId: chosen });
    if (!result.ok) {
      setBusy(false);
      return setError(result.error);
    }
    router.push(`/studio/designs/${result.data.design.id}`);
  }

  return (
    <dialog ref={dialog} className="wk-dialog" onClose={onClose} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} aria-labelledby="wk-size-title">
      <div className="wk-dialog-body">
        <div className="wk-dialog-head">
          <h2 id="wk-size-title">{w.sizeTitle}</h2>
          <button type="button" className="wk-x" onClick={() => dialog.current?.close()} aria-label={w.close}>×</button>
        </div>
        <p className="text-sm text-mid">{w.sizeLead}</p>
        {options === null ? (
          <p className="text-sm text-mid"><span className="studio-spinner" aria-hidden="true" /></p>
        ) : options.length === 0 ? (
          <p className="text-sm text-mid">{w.noSizes}</p>
        ) : (
          <div className="wk-sizes" role="radiogroup" aria-label={w.otherSize}>
            {options.map((option) => (
              <label key={option.id} className="wk-size" data-chosen={chosen === option.id || undefined}>
                <input type="radio" name="wk-size" value={option.id} checked={chosen === option.id} onChange={() => setChosen(option.id)} />
                <span className="wk-size-shape" aria-hidden="true" style={{ aspectRatio: `${option.width} / ${option.height}` }} />
                <span className="grid">
                  <strong>{option.name}</strong>
                  <span className="text-xs text-mid">{fmt(w.sizeMm, { w: option.width, h: option.height })}{option.approx ? ` · ${w.approx}` : ""}</span>
                </span>
              </label>
            ))}
          </div>
        )}
        {error && <p role="alert" className="studio-auth-alert">{error}</p>}
        <div className="flex justify-end">
          <button type="button" className="btn" onClick={create} disabled={busy || !chosen}>{busy ? w.sizeBusy : w.sizeCreate}</button>
        </div>
      </div>
    </dialog>
  );
}
