"use client";

import { useEffect, useRef, useState } from "react";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import type { PrintIssue, PrintReport } from "@/lib/studio/print-check";

/**
 * The check before a print export: what to fix, what to look at, then the print PDF (or a 300 dpi PNG).
 * Problems never block the download; the button says "Download anyway" instead.
 */
export function PrintCheckDialog({ inspect, onPdf, onPng, onClose }: {
  inspect: () => Promise<PrintReport>;
  onPdf: (dpi: 300 | 600) => Promise<void>;
  onPng: () => Promise<void>;
  onClose: () => void;
}) {
  const t = useEditorText().printCheck;
  const dialog = useRef<HTMLDialogElement>(null);
  const [report, setReport] = useState<PrintReport | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dpi, setDpi] = useState<300 | 600>(300);

  // The check runs once, when the dialog opens.
  const first = useRef(inspect);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
    let live = true;
    first.current().then((r) => { if (live) setReport(r); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);

  const errors = report?.issues.filter((i) => i.level === "error") ?? [];
  const warnings = report?.issues.filter((i) => i.level === "warning") ?? [];
  const colours = warnings.filter((i): i is Extract<PrintIssue, { kind: "colour" }> => i.kind === "colour");
  const others = warnings.filter((i) => i.kind !== "colour");

  const message = (issue: PrintIssue) => {
    switch (issue.kind) {
      case "outside": return fmt(t.outside, { element: issue.element });
      case "safe": return fmt(t.safe, { element: issue.element, mm: issue.mm });
      case "resolution": return fmt(issue.level === "error" ? t.lowRes : t.softRes, { element: issue.element, dpi: issue.dpi });
      default: return "";
    }
  };

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="wk-dialog pc-dialog" onClose={onClose} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} aria-labelledby="pc-title">
      <div className="wk-dialog-body">
        <div className="wk-dialog-head">
          <h2 id="pc-title">{t.title}</h2>
          <button type="button" className="wk-x" onClick={() => dialog.current?.close()} aria-label={t.close}>×</button>
        </div>
        <p className="text-sm text-mid">{t.lead}</p>

        {!report && !failed && <p className="text-sm" role="status"><span className="studio-spinner" aria-hidden="true" /> {t.checking}</p>}
        {report && report.issues.length === 0 && <p className="pc-ok" role="status">✓ {t.allGood}</p>}

        {errors.length > 0 && (
          <section className="pc-group pc-error">
            <h3>{fmt(t.errors, { n: errors.length })}</h3>
            <ul>{errors.map((issue, i) => <li key={i}>{message(issue)}</li>)}</ul>
          </section>
        )}
        {warnings.length > 0 && (
          <section className="pc-group pc-warning">
            <h3>{fmt(t.warnings, { n: warnings.length })}</h3>
            <ul>
              {others.map((issue, i) => <li key={i}>{message(issue)}</li>)}
              {colours.length > 0 && (
                <li>
                  {t.colour}
                  <span className="pc-swatches">
                    {colours.map((c) => <span key={c.colour} className="pc-swatch" style={{ background: c.colour }} title={c.colour}><span>{c.colour}</span></span>)}
                  </span>
                </li>
              )}
            </ul>
          </section>
        )}

        <div className="grid gap-1">
          <span className="text-sm font-medium">{t.quality}</span>
          <div className="studio-segment flex-wrap" role="group" aria-label={t.quality}>
            <button type="button" aria-pressed={dpi === 300} onClick={() => setDpi(300)}>{t.standard}</button>
            <button type="button" aria-pressed={dpi === 600} onClick={() => setDpi(600)}>{t.high}</button>
          </div>
          {dpi === 600 && <span className="text-xs text-mid">{t.highNote}</span>}
        </div>
        <p className="text-xs text-mid">{t.notes}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn" disabled={busy || (!report && !failed)} onClick={() => void run(() => onPdf(dpi))}>
            {busy ? t.preparing : errors.length ? t.anyway : t.pdf}
          </button>
          <button type="button" className="btn btn-outline" disabled={busy || (!report && !failed)} onClick={() => void run(onPng)}>{t.png}</button>
        </div>
      </div>
    </dialog>
  );
}
