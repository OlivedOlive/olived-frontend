"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useModal } from "@/components/studio/useModal";
import { fieldName } from "@/lib/studio/check-text";
import { loadFonts } from "@/lib/studio/fonts";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt, plur } from "@/lib/studio/i18n/format";
import { getPackaging } from "@/lib/studio/label-artwork";
import { fitLayout, fixOverlaps, labelSize, placeFields } from "@/lib/studio/layout";
import { postJson } from "@/lib/studio/post";
import type { DesignContent, DesignDetail, Market } from "@/lib/studio/types";

const MAX = 12;
/** About the sale, not printed on the label. */
const NOT_PRINTED = ["saleLocation", "salesChannel", "destinationCountry"];
const FRONT = ["brandName", "productName", "productNameFr", "productNameAr", "origin", "claim", "netQuantity"];
const panelFor = (key: string): 0 | 1 | 2 => (FRONT.includes(key) ? 1 : key === "nutrition" || key === "categoryStatement" ? 2 : 0);

/** One draft made by the server: `own` client's wording replaced, `todo` still to write, `texts` free texts to translate. */
type Made = {
  id: string; name: string; market: { code: string; name: string }; content: DesignContent;
  own: string[]; todo: string[]; texts: number; ready: boolean;
};

/** Puts the new country's wording on the client's own label layout and saves it. False when that failed. */
async function arrange(design: Made, template: DesignDetail["template"]) {
  const { content } = design;
  const unit = content.artwork?.layout?.unit;
  if (!unit || design.ready) return true;
  await loadFonts();
  const { line } = getPackaging(template);
  const keys = Object.keys(content.fields).filter((key) => !NOT_PRINTED.includes(key) && content.fields[key]?.trim());
  const { layout } = placeFields(unit, content, template, line, keys.map((key) => ({ key })), panelFor);
  const next = fixOverlaps(fitLayout(layout, content), content, labelSize(template)).layout;
  const saved = await postJson(`/designs/${design.id}/versions`, {
    content: { ...content, artwork: { ...content.artwork, layout: { ...content.artwork?.layout, unit: next } } }, autosave: true,
  });
  return saved.ok;
}

/** Makes the same design for other countries: one draft each, with that country's own label wording. */
export function MarketsDialog({ designId, marketId, template, onClose }: { designId: string; marketId: string; template: DesignDetail["template"]; onClose: () => void }) {
  const { m, locale } = useStudioI18n();
  const t = useEditorText();
  const k = t.kit;
  const { ref: dialog, onClose: closed } = useModal(onClose);
  const [markets, setMarkets] = useState<Market[] | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [find, setFind] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [made, setMade] = useState<(Made & { arranged: boolean })[] | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/studio/catalog/markets", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { markets: Market[] }) => { if (live) setMarkets(data.markets.filter((market) => market.id !== marketId)); })
      .catch(() => { if (live) { setMarkets([]); setError(m.common.genericError); } });
    return () => { live = false; };
  }, [marketId, m.common.genericError]);

  const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const shown = (markets ?? []).filter((market) => plain(`${market.name} ${market.code}`).includes(plain(find.trim())));

  async function create() {
    setBusy(true);
    setError("");
    const result = await postJson<{ designs: Made[] }>(`/designs/${designId}/markets`, { marketIds: chosen });
    if (!result.ok) {
      setBusy(false);
      return setError(result.error);
    }
    const designs = [];
    for (const design of result.data.designs) designs.push({ ...design, arranged: await arrange(design, template).catch(() => false) });
    setBusy(false);
    setMade(designs);
  }

  const names = (keys: string[]) => new Intl.ListFormat(locale, { type: "unit" }).format(keys.map((key) => fieldName(t, key)));

  return (
    <dialog ref={dialog} className="wk-dialog" onClose={closed} onCancel={(e) => { if (busy) e.preventDefault(); }}
      onClick={(e) => { if (e.target === dialog.current && !busy) dialog.current?.close(); }} aria-labelledby="wk-markets-title">
      <div className="wk-dialog-body">
        <div className="wk-dialog-head">
          <h2 id="wk-markets-title">{made ? plur(locale, k.marketsDone, made.length) : k.marketsTitle}</h2>
          <button type="button" className="wk-x" disabled={busy} onClick={() => dialog.current?.close()} aria-label={m.work.close}>×</button>
        </div>
        <p className="text-sm text-mid">{made ? k.marketsDoneLead : k.marketsLead}</p>
        {made ? (
          <>
            <ul className="wk-made">
              {made.map((design) => (
                <li key={design.id}>
                  <div className="wk-made-head">
                    <strong>{design.market.name}</strong>
                    <Link href={`/studio/designs/${design.id}`} className="btn btn-outline min-h-9 px-3 text-sm" aria-label={`${k.marketsOpen}: ${design.name}`}>{k.marketsOpen}</Link>
                  </div>
                  {design.todo.length > 0 && <p>{fmt(k.marketsTodo, { fields: names(design.todo) })}</p>}
                  {design.own.length > 0 && <p>{fmt(k.marketsOwn, { fields: names(design.own) })}</p>}
                  {design.texts > 0 && <p>{plur(locale, k.marketsTexts, design.texts)}</p>}
                  {design.ready && <p>{k.marketsReady}</p>}
                  {!design.arranged && <p className="text-danger">{k.marketsLayout}</p>}
                </li>
              ))}
            </ul>
            <div className="flex justify-end"><Link href="/studio/designs" className="btn">{k.marketsAll}</Link></div>
          </>
        ) : (
          <>
            {markets === null ? (
              <p className="text-sm text-mid"><span className="studio-spinner" aria-hidden="true" /></p>
            ) : (
              <>
                <input type="search" className="input" value={find} onChange={(e) => setFind(e.target.value)} placeholder={k.marketsFind} aria-label={k.marketsFind} />
                {shown.length === 0 && find && <p className="text-sm text-mid">{fmt(k.marketsNone, { text: find })}</p>}
                <div className="wk-markets" role="group" aria-label={k.markets}>
                  {shown.map((market) => {
                    const on = chosen.includes(market.id);
                    return (
                      <label key={market.id} data-chosen={on || undefined}>
                        <input type="checkbox" checked={on} disabled={busy || (!on && chosen.length >= MAX)}
                          onChange={() => setChosen((list) => (on ? list.filter((id) => id !== market.id) : [...list, market.id]))} />
                        {market.name}
                      </label>
                    );
                  })}
                </div>
                {chosen.length >= MAX && <p className="text-sm text-mid">{k.marketsMax}</p>}
              </>
            )}
            {error && <p role="alert" className="studio-auth-alert">{error}</p>}
            <div className="flex justify-end">
              <button type="button" className="btn" onClick={create} disabled={busy || !chosen.length}>
                {busy ? k.marketsBusy : plur(locale, k.marketsCreate, chosen.length)}
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
