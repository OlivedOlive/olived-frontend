"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DesignMessages } from "@/components/studio/DesignMessages";
import { LabelNeeds, LabelUpload } from "@/components/studio/LabelUpload";
import { PackagingPreview } from "@/components/studio/PackagingPreview";
import { READY_STEPS, Steps } from "@/components/studio/Steps";
import { checkMessage, checkName } from "@/lib/studio/check-text";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import { sendLabelSnapshot } from "@/lib/studio/label-snapshot";
import { postJson } from "@/lib/studio/post";
import { withReadyLabel } from "@/lib/studio/ready-label";
import type { CheckResult, DesignContent, DesignDetail, PanelFace, ReadyLabel } from "@/lib/studio/types";
import { useLeaving } from "@/lib/studio/use-leaving";

const CHECK_INTERVAL_MS = 3000;
const CHANNELS = ["Retail", "Online", "Food service", "Wholesale"];
const REAL_SIZES = ["artwork-reference", "supplied-size"];

/** The bottle's label area in millimetres, or null while its supplier has not confirmed it. */
export function labelArea(template: { widthMm: string; heightMm: string; zones?: { geometry?: string } }) {
  return REAL_SIZES.includes(template.zones?.geometry ?? "") ? { width: Number(template.widthMm), height: Number(template.heightMm) } : null;
}

/**
 * A project whose label was designed elsewhere: the result of the market check, the label on the bottle in
 * 3D and flat in 2D, its file, and sending it to the OLIVED team. Every change is saved at once.
 */
export function ReadyLabelProject({ design }: { design: DesignDetail }) {
  const router = useRouter();
  const text = useEditorText();
  const t = text.ready;
  const e = text.editor;
  const version = design.versions[0]!;
  const [content, setContent] = useState<DesignContent>(version.content);
  const [saved, setSaved] = useState(version.content);
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [face, setFace] = useState<PanelFace>("front");
  const ready = content.artwork!.ready!;
  const rules = design.market.ruleSets[0]?.rules;
  const market = design.market.name;
  const marketLabel = (key: string) => rules?.requiredFields.find((f) => f.key === key)?.label;
  const editable = design.status === "DRAFT" || design.status === "CHANGES_REQUESTED";
  const validation = version.validationResults[0];
  const review = version.approvals[0];
  const checking = design.status === "SUBMITTED" && !validation;

  useEffect(() => {
    if (!checking) return;
    const timer = setInterval(() => router.refresh(), CHECK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [checking, router]);

  // The market check, on what is on the screen.
  useEffect(() => {
    let live = true;
    let again: ReturnType<typeof setTimeout> | undefined;
    const run = () => void postJson<{ results: CheckResult[] }>(`/designs/${design.id}/check`, { content }).then((result) => {
      if (!live) return;
      if (result.ok) setResults(result.data.results);
      else again = setTimeout(run, 3000);
    });
    const timer = setTimeout(run, 200);
    return () => { live = false; clearTimeout(timer); clearTimeout(again); };
  }, [design.id, content]);

  async function save(next: DesignContent, auto = true) {
    const result = await postJson(`/designs/${design.id}/versions`, { content: next, autosave: auto });
    if (result.ok) setSaved(next);
    else setMessage(result.error);
    return result.ok;
  }

  // Changes save by themselves a moment after the last one.
  useEffect(() => {
    if (content === saved || !editable) return;
    const timer = setTimeout(() => void save(content), 700);
    return () => clearTimeout(timer);
  }, [content, saved, editable]); // eslint-disable-line react-hooks/exhaustive-deps

  useLeaving(() => { if (content !== saved && editable && !busy) void save(content); });

  const setReady = (change: Partial<ReadyLabel>) => setContent({ ...content, artwork: { ...content.artwork!, ready: { ...ready, ...change } } });
  const confirm = (key: string, on: boolean) => setReady({ confirmed: on ? [...ready.confirmed, key] : ready.confirmed.filter((k) => k !== key) });
  const setField = (key: string, value: string) => setContent({ ...content, fields: { ...content.fields, [key]: value } });

  async function replace(next: ReadyLabel, brand: string) {
    const updated = withReadyLabel({ ...content, fields: { ...content.fields, brandName: brand } }, next);
    const result = await postJson(`/designs/${design.id}/versions`, { content: updated });
    if (!result.ok) return result.error;
    setSaved(updated);
    setContent(updated);
    setResults(null);
    setReplacing(false);
    router.refresh();
  }

  async function submit() {
    setBusy(true);
    setMessage(t.sending);
    if (content === saved || (await save(content))) {
      await sendLabelSnapshot(design.id, content, design.template);
      const result = await postJson<{ design: { status: DesignDetail["status"] } }>(`/designs/${design.id}/submit`);
      setMessage(!result.ok ? result.error : result.data.design.status === "CHANGES_REQUESTED" ? e.checkSentBack : "");
      router.refresh();
    }
    setBusy(false);
  }

  const is = (...statuses: CheckResult["status"][]) => (results ?? []).filter((r) => statuses.includes(r.status));
  const errors = is("error");
  const byTeam = is("warning", "unverified");
  const passed = is("pass");
  const tone = !results ? "wait" : errors.length ? "fix" : "good";

  const row = (result: CheckResult, n: number) => {
    const name = checkName(text, result, marketLabel);
    return (
      <li key={`${result.label}-${result.field ?? ""}-${n}`} data-status={result.status}>
        <span className="ready-mark" aria-hidden="true">{{ pass: "✓", error: "✕", warning: "!", unverified: "?" }[result.status]}</span>
        <span className="ready-item">
          <strong>{name}</strong>
          {result.status !== "pass" && result.message && <span>{checkMessage(text, result, name, marketLabel)}</span>}
        </span>
        {editable && result.field && result.code === "readyMissing" && (
          <button type="button" className="ready-confirm" onClick={() => confirm(result.field!, true)} aria-label={`${t.confirm}: ${name}`}>{t.confirm}</button>
        )}
        {editable && result.field && result.code === "readyConfirmed" && (
          <button type="button" className="ready-undo" onClick={() => confirm(result.field!, false)} aria-label={`${t.undo}: ${name}`}>{t.undo}</button>
        )}
      </li>
    );
  };

  return (
    <div className="grid gap-4">
      <div className="card studio-steps-bar">
        <Steps steps={READY_STEPS} current={replacing ? "label" : "result"} available={editable ? ["label", "result"] : []} onSelect={(step) => setReplacing(step === "label")} />
      </div>

      {design.status === "CHANGES_REQUESTED" && (review || (validation && !validation.passed)) && (
        <p role="status" className="rounded-xl border border-danger/30 bg-white p-3 text-sm text-danger">
          {review ? (review.comment ? fmt(e.changesAskedWith, { comment: review.comment }) : e.changesAsked) : e.checkSentBack}
        </p>
      )}
      {(design.status === "SUBMITTED" || design.status === "APPROVED") && (
        <div role="status" className="studio-done">
          <span className="studio-done-icon" aria-hidden="true">✓</span>
          <div className="grid gap-1">
            <strong>{design.status === "APPROVED" ? e.approvedTitle : e.sentTitle}</strong>
            <span className="text-sm">{design.status === "APPROVED" ? review?.comment || e.approvedText : e.sentText}</span>
            <span className="mt-2"><Link href="/studio/designs" className="btn">{e.backToStudio}</Link></span>
          </div>
        </div>
      )}

      {replacing ? (
        <div className="ready-layout">
          <div className="card grid gap-5">
            <h2 className="text-3xl">{t.replace}</h2>
            <LabelUpload area={labelArea(design.template)} languages={design.market.languages} brand={content.fields.brandName ?? ""}
              onSave={replace} onBack={() => setReplacing(false)} backLabel={t.cancel} />
          </div>
          <LabelNeeds market={market} languages={design.market.languages} />
        </div>
      ) : (
        <div className="ready-layout ready-project">
          <section className="card ready-result" data-tone={tone} aria-live="polite">
            <h2>
              {!results ? text.checklist.checking
                : errors.length ? fmt(t.resultMissing, { n: errors.length })
                  : byTeam.length ? fmt(t.resultConfirm, { n: byTeam.length }) : fmt(t.resultGood, { market })}
            </h2>
            <p>{ready.read === "file" ? t.readFile : ready.read === "ocr" ? t.readOcr : t.readNone}</p>
            {rules?.draft && <p className="text-gold">{fmt(t.marketDraft, { market })}</p>}
            {errors.length > 0 && <><h3>{t.toFix}</h3><ul className="ready-list">{errors.map(row)}</ul></>}
            {byTeam.length > 0 && <><h3>{t.toCheck}</h3><ul className="ready-list">{byTeam.map(row)}</ul></>}
            {passed.length > 0 && (
              <details>
                <summary>{t.found} ({passed.length})</summary>
                <ul className="ready-list">{passed.map(row)}</ul>
              </details>
            )}
            {ready.text && <details><summary>{t.seeText}</summary><pre dir="auto">{ready.text}</pre></details>}
            <p className="text-xs">
              {t.note}
              {rules?.source && <> <a href={rules.source} target="_blank" rel="noreferrer" className="underline">{e.officialSource}</a>.</>}
            </p>
            {editable && (
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" data-option="submit" className="btn" disabled={busy || !results || errors.length > 0} onClick={submit}>{t.submit}</button>
                {message && <p role="status" className="text-sm">{message}</p>}
              </div>
            )}
          </section>

          <div className="ready-views">
            <PackagingPreview title={t.view3d} content={content} template={design.template} part="unit" face={face} onFace={setFace} initialView="3d" initialYaw={-20} />
            <PackagingPreview title={t.view2d} content={content} template={design.template} part="unit" face={face} onFace={setFace} initialView="flat" />
          </div>

          <div className="grid gap-4">
            <section className="card grid gap-3">
              <h2 className="text-2xl">{t.fileTitle}</h2>
              <ul className="ready-files">
                {ready.files.map((file) => (
                  <li key={file.place}>
                    <span><strong>{file.place === "wrap" ? t.file : file.place === "front" ? t.front : text.preview.views.back}</strong>
                      <span dir="ltr">{file.name}</span>
                      <span>{file.widthMm} × {file.heightMm} mm{file.vector ? "" : ` · ${file.widthPx} × ${file.heightPx} px`}</span></span>
                    <a data-option="download" className="btn btn-outline" href={file.original ?? file.src} download={file.name}>{t.download}</a>
                  </li>
                ))}
              </ul>
              {editable && <button type="button" className="btn btn-outline justify-self-start" onClick={() => setReplacing(true)}>{t.replace}</button>}
            </section>

            <section className="card grid gap-3">
              <h2 className="text-2xl">{e.detailsTitle}</h2>
              <p className="text-sm text-mid">{design.template.variant.product.name} · {design.template.variant.name} · {market}</p>
              <fieldset className="grid gap-3 sm:grid-cols-2" disabled={!editable || busy}>
                <label className="field">{t.brand}
                  <input className="input" maxLength={80} value={content.fields.brandName ?? ""} onChange={(event) => setField("brandName", event.target.value)} />
                </label>
                <label className="field">{e.saleLocation}
                  <input className="input" maxLength={160} value={content.fields.saleLocation ?? ""} onChange={(event) => setField("saleLocation", event.target.value)} />
                </label>
                <label className="field">{e.salesChannel}
                  <select className="input" value={content.fields.salesChannel ?? ""} onChange={(event) => setField("salesChannel", event.target.value)}>
                    <option value="">{text.channels.choose}</option>
                    {CHANNELS.map((channel) => <option key={channel} value={channel}>{text.channels[channel] ?? channel}</option>)}
                  </select>
                </label>
              </fieldset>
            </section>
            <DesignMessages path={`/designs/${design.id}`} side="client" />
          </div>
        </div>
      )}
    </div>
  );
}
