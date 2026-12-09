"use client";

import { useEffect, useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";

type Status = { enabled: boolean; languages: Record<string, string> };
let status: Promise<Status> | null = null;
/** Asked once per page: whether the server has translation help, and in which languages. */
function loadStatus() {
  status ??= fetch("/api/studio/translate", { cache: "no-store" })
    .then((res) => (res.ok ? (res.json() as Promise<Status>) : { enabled: false, languages: {} }))
    .catch(() => ({ enabled: false, languages: {} }));
  return status;
}

/** Fields that are numbers or codes: nothing to translate. */
const NOT_TEXT = new Set(["barcode", "lot", "productionDate", "bestBefore", "netQuantity", "website"]);

/**
 * Translation help under a label text field: a machine draft in another language that the client
 * adds below the text, uses instead of it, or discards. The market's languages come first.
 */
export function TranslateHelp({ field, label, text, marketLanguages, marketName, onChange }: {
  field: string;
  label: string;
  text: string;
  marketLanguages: string[];
  marketName: string;
  onChange: (text: string) => void;
}) {
  const { m, locale } = useStudioI18n();
  const t = m.translate;
  const [available, setAvailable] = useState<Status | null>(null);
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    void loadStatus().then((s) => { if (live) setAvailable(s); });
    return () => { live = false; };
  }, []);

  if (!available?.enabled || NOT_TEXT.has(field) || !text.trim()) return null;
  const codes = Object.keys(available.languages);
  const names = new Intl.DisplayNames([intlLocale(locale)], { type: "language" });
  const nameOf = (code: string) => { try { return names.of(code) ?? code; } catch { return code; } };
  const market = marketLanguages.filter((code) => codes.includes(code));
  const others = codes.filter((code) => !market.includes(code)).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const target = to || market[0] || others[0] || "";

  async function translate() {
    setBusy(true);
    setError("");
    setDraft("");
    const result = await postJson<{ translation: string }>("/translate", { text, to: target, field: label });
    setBusy(false);
    if (!result.ok) return setError(result.error);
    setDraft(result.data.translation);
  }
  const stop = (event: { preventDefault: () => void }) => event.preventDefault();

  if (!open) {
    return (
      <button type="button" className="studio-translate-open" onClick={(e) => { stop(e); setOpen(true); }}>
        <span aria-hidden="true">🌐</span> {t.button}
      </button>
    );
  }
  return (
    <span className="studio-translate" onClick={stop}>
      <span className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold">{t.into}</span>
        <select className="input min-h-9 w-auto px-2 text-sm" value={target} onChange={(e) => setTo(e.target.value)} aria-label={t.into}>
          {market.length > 0 && (
            <optgroup label={fmt(t.marketLanguages, { market: marketName })}>
              {market.map((code) => <option key={code} value={code}>{nameOf(code)}</option>)}
            </optgroup>
          )}
          <optgroup label={t.otherLanguages}>
            {others.map((code) => <option key={code} value={code}>{nameOf(code)}</option>)}
          </optgroup>
        </select>
        <button type="button" className="btn min-h-9 px-3 text-sm" disabled={busy || !target} onClick={() => void translate()}>{busy ? t.busy : t.draft}</button>
        <button type="button" className="studio-translate-x" onClick={() => { setOpen(false); setDraft(""); setError(""); }} aria-label={t.discard}>×</button>
      </span>
      {error && <span role="alert" className="text-sm text-danger">{error}</span>}
      {draft && (
        <span className="studio-translate-draft">
          <span className="studio-translate-text" dir="auto">{draft}</span>
          <span className="text-xs text-mid">{fmt(t.note, { language: nameOf(target) })}</span>
          <span className="flex flex-wrap gap-1.5">
            <button type="button" className="studio-place" onClick={() => { onChange(`${text.trimEnd()}\n${draft}`); setDraft(""); setOpen(false); }}>{t.add}</button>
            <button type="button" className="studio-place" onClick={() => { onChange(draft); setDraft(""); setOpen(false); }}>{t.replace}</button>
            <button type="button" className="studio-place" onClick={() => setDraft("")}>{t.discard}</button>
          </span>
        </span>
      )}
    </span>
  );
}
