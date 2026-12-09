"use client";

import { confirmDialog } from "@/components/studio/ConfirmDialog";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AssetLibrary } from "@/components/studio/AssetLibrary";
import { BarcodeHint } from "@/components/studio/BarcodeHint";
import { PlaceholderFill } from "@/components/studio/PlaceholderFill";
import { TranslateHelp } from "@/components/studio/TranslateHelp";
import { DesignMessages } from "@/components/studio/DesignMessages";
import { FieldHelp, StepGuide } from "@/components/studio/FieldHelp";
import { LabelEditor } from "@/components/studio/LabelEditor";
import { MarketChecklist } from "@/components/studio/MarketChecklist";
import { PackagingPreview, PARTS } from "@/components/studio/PackagingPreview";
import { Steps, type ProjectStep } from "@/components/studio/Steps";
import { checkMessage, fieldName } from "@/lib/studio/check-text";
import { defaultPanel, fillCopy, getPackaging } from "@/lib/studio/label-artwork";
import { requestField } from "@/lib/studio/focus-field";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt, plur } from "@/lib/studio/i18n/format";
import { sendLabelSnapshot } from "@/lib/studio/label-snapshot";
import { enlargeText, fitLayout, labelSize, layoutOf, layoutProblems, placeFields } from "@/lib/studio/layout";
import { postJson } from "@/lib/studio/post";
import type { Artwork, CheckResult, DesignContent, DesignDetail, PackagePart, Panel, PanelFace } from "@/lib/studio/types";

const CHECK_INTERVAL_MS = 3000;
/** Changes are saved by themselves this long after the last one. */
const AUTOSAVE_MS = 2500;
const EMPTY_ARTWORK: Artwork = { font: "serif", panels: {} };
/** Fields printed on the front of the label; every other label field goes on the left or right side. */
const FRONT_KEYS = ["brandName", "productName", "productNameFr", "productNameAr", "origin", "claim", "netQuantity"];
/** Fields about the sale itself, not printed on the label. */
const DETAIL_KEYS = ["saleLocation", "salesChannel", "destinationCountry"];
const stepOf = (key: string): ProjectStep => (DETAIL_KEYS.includes(key) ? "details" : FRONT_KEYS.includes(key) ? "front" : "sides");
const ORDER: ProjectStep[] = ["details", "front", "sides", "review"];
const OPTIONAL_KEYS = ["ingredients", "nutrition", "lot", "barcode"];
/** The values stored for the sales channel; the page shows each in the reader's language. */
const CHANNELS = ["Retail", "Online", "Food service", "Wholesale"];

type SaveState = { state: "idle" | "saving" | "saved" } | { state: "error"; error: string };

/**
 * A packaging project, step by step: the sale details, the front of the label, its left and right sides,
 * then the 3D check and the submission. Changes save by themselves a moment after the last one, and
 * leaving the page with changes still unsaved saves them first (or asks).
 */
export function DesignEditor({ design }: { design: DesignDetail }) {
  const router = useRouter();
  const t = useEditorText();
  const e = t.editor;
  const { locale } = useStudioI18n();
  const version = design.versions[0];
  const [content, setContent] = useState<DesignContent>(
    version?.content ?? { fields: {}, colors: { primary: "#1c1a16", secondary: "#e8d9bc" } },
  );
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [autosave, setAutosave] = useState<SaveState>({ state: "idle" });
  const [part, setPart] = useState<PackagePart>("retail");
  const [face, setFace] = useState<PanelFace>("front");
  const [library, setLibrary] = useState(false);
  // Set once this visit sends the design for review, to show the way back to the Studio.
  const [sent, setSent] = useState(false);
  // The latest live check, so each text box shows whether it passes now, not at the last submission.
  const [live, setLive] = useState<CheckResult[] | null>(null);
  // Sending was refused for overlapping blocks: the label editor opens on them.
  const [reveal, setReveal] = useState(false);
  // The newest content and whether it is saved, for the autosave and the leave-page guard.
  const latest = useRef({ content, dirty });
  useEffect(() => { latest.current = { content, dirty }; });

  const rules = design.market.ruleSets[0]?.rules;
  const requiredFields = (rules?.requiredFields ?? []).map((f) => ({ key: f.key, label: fieldName(t, f.key, f.label) }));
  const marketLabel = (key: string) => rules?.requiredFields.find((f) => f.key === key)?.label;
  // The market's minimum letter height for its required texts (the EU's 1.2 mm when the market sets none).
  const minText = rules?.checks?.find((c) => c.kind === "minTextHeight")?.mm;
  const textRule = { mm: minText ?? 1.2, fields: (rules?.requiredFields ?? []).map((f) => f.key) };
  const artwork = content.artwork ?? EMPTY_ARTWORK;
  const { line, slug, volume } = getPackaging(design.template);
  const organic = slug.includes("organic");
  const extraFields = [...OPTIONAL_KEYS, ...(organic ? ["organicControl"] : [])].map((key) => ({ key, label: fieldName(t, key) }));
  const fields = [...requiredFields, ...extraFields.filter((field) => !requiredFields.some(({ key }) => key === field.key))];
  const templateCopy = fillCopy(rules?.copy ?? {}, volume);
  const emptyWithTemplate = fields.filter(({ key }) => templateCopy[key] && !content.fields[key]?.trim());
  const logoPlacement = artwork.logoPlacement ?? { x: 50, y: 10, size: 70 };
  const labelFit = artwork.labelFit ?? { offset: 7, height: 84 };
  const panel = artwork.panels[part]?.[face] ?? defaultPanel(content, part, face);
  const validation = version?.validationResults[0];
  const issues = validation?.issues ?? [];
  const review = version?.approvals[0];
  const editable = design.status === "DRAFT" || design.status === "CHANGES_REQUESTED";
  const checking = design.status === "SUBMITTED" && !validation;
  // A notification opens a given step (?step=review for a decision or a reply).
  const asked = useSearchParams().get("step");
  const [step, setStep] = useState<ProjectStep>(
    ORDER.includes(asked as ProjectStep) ? (asked as ProjectStep) : editable ? "front" : "review",
  );

  // The market check runs in the background, so reload until its result arrives.
  useEffect(() => {
    if (!checking) return;
    const timer = setInterval(() => router.refresh(), CHECK_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [checking, router]);

  function change(next: DesignContent) {
    // Text frames on the label follow their wording, so a field edited in the form refits its block.
    const unit = next.artwork?.layout?.unit;
    if (unit) {
      const fitted = fitLayout(unit, next);
      if (fitted !== unit) next = { ...next, artwork: { ...next.artwork!, layout: { ...next.artwork!.layout, unit: fitted } } };
    }
    setContent(next);
    setDirty(true);
    setMessage("");
  }

  function changePanel(next: Panel) {
    change({ ...content, artwork: { ...artwork, panels: {
      ...artwork.panels,
      [part]: { ...artwork.panels[part], [face]: next },
    } } });
  }

  /**
   * Saves the newest content. A manual save adds a version; an autosave updates the latest unsent one.
   * Changes made while it was on its way stay unsaved, and the next autosave takes them.
   */
  const saving = useRef<Promise<boolean> | null>(null);
  async function save(auto = false): Promise<boolean> {
    if (saving.current) await saving.current;
    const outgoing = latest.current.content;
    const run = postJson(`/designs/${design.id}/versions`, { content: outgoing, autosave: auto }).then((result) => {
      if (!result.ok) {
        setAutosave({ state: "error", error: result.error });
        if (!auto) setMessage(result.error);
        return false;
      }
      if (latest.current.content === outgoing) setDirty(false);
      setAutosave({ state: auto ? "saved" : "idle" });
      return true;
    });
    saving.current = run;
    try {
      return await run;
    } finally {
      if (saving.current === run) saving.current = null;
    }
  }

  // Autosave: a moment after the last change.
  useEffect(() => {
    if (!dirty || !editable || busy) return;
    const timer = setTimeout(() => {
      setAutosave({ state: "saving" });
      void save(true);
    }, AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [content, dirty, editable, busy]); // eslint-disable-line react-hooks/exhaustive-deps

  // Closing the tab or reloading with unsaved changes: the browser asks first.
  useEffect(() => {
    if (!editable) return;
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!latest.current.dirty && !saving.current) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [editable]);

  // A link inside the Studio with unsaved changes: save, then go; if saving fails, ask.
  useEffect(() => {
    if (!editable) return;
    const onClick = (event: MouseEvent) => {
      if (!latest.current.dirty || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || (url.pathname === window.location.pathname && url.hash)) return;
      event.preventDefault();
      event.stopPropagation();
      void save(true).then(async (ok) => {
        if (ok || (await confirmDialog(e.leaveConfirm))) router.push(url.pathname + url.search + url.hash);
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [editable]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Moving to another step keeps the work: unsaved changes are saved first. */
  async function goTo(next: ProjectStep) {
    setReveal(false);
    if (dirty && editable) {
      setBusy(true);
      await save(true);
      setBusy(false);
    }
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * Sending with errors in the live check: instead of sending, open the first problem where it is fixed.
   * Overlapping blocks open the label editor on them; a text opens its step with the text selected.
   */
  function showFirstError(): boolean {
    const errors = live?.filter((r) => r.status === "error") ?? [];
    const first = errors[0];
    if (!first) return false;
    setMessage(plur(locale, e.fixBeforeSending, errors.length));
    if (first.labelKey === "overlap") {
      const layout = layoutOf(content, design.template, line);
      const width = labelSize(design.template).width;
      const { overlap } = layoutProblems(layout, width);
      const block = layout.elements.find((item) => overlap.has(item.id));
      const panel = block ? Math.min(2, Math.floor(((block.x + block.w / 2) / width) * 3)) : 1;
      setReveal(true);
      setStep(panel === 1 ? "front" : "sides");
    } else if (first.field) {
      setStep(stepOf(first.field));
      requestField(first.field);
    } else {
      return true; // A check of the whole design: its row in the list on this step shows what to do.
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  async function run(action: "save" | "submit") {
    if (action === "submit" && showFirstError()) return;
    setBusy(true);
    const saved = !latest.current.dirty || (await save());
    if (saved && action === "submit") {
      // The flat label goes with the email to OLIVED; the design is sent even if the picture is not.
      await sendLabelSnapshot(design.id, content, design.template);
      const result = await postJson<{ design: { status: DesignDetail["status"] } }>(`/designs/${design.id}/submit`);
      if (!result.ok) setMessage(result.error);
      else if (result.data.design.status === "CHANGES_REQUESTED") {
        // The market check ran at once and found problems: the design is the client's again.
        setMessage(e.checkSentBack);
      } else {
        setSent(true);
        setStep("review");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } else if (saved) {
      setMessage(e.savedMessage);
    }
    router.refresh();
    setBusy(false);
  }

  const next = ORDER[ORDER.indexOf(step) + 1];
  const previous = ORDER[ORDER.indexOf(step) - 1];
  const stepFields = fields.filter(({ key }) => stepOf(key) === step);
  const stepEmpty = emptyWithTemplate.filter(({ key }) => stepOf(key) === step);
  const variant = design.template.variant;
  const openField = (key: string) => setStep(stepOf(key));
  /** Sides of the label, by position: 0 left side, 1 front, 2 right side. */
  const SIDE_NAMES = [e.sideLeft, e.sideFront, e.sideRight];
  const fallbackPanel = (key: string): 0 | 1 | 2 => (stepOf(key) === "front" ? 1 : key === "nutrition" || key === "categoryStatement" ? 2 : 0);

  /** Enlarges the blocks the text height check names, then says what changed. */
  function fixTextSize(sizes: Record<string, number>) {
    const { layout, grown } = enlargeText(layoutOf(content, design.template, line), content, sizes, labelSize(design.template).width);
    if (!grown) return;
    change({ ...content, artwork: { ...artwork, layout: { ...artwork.layout, unit: layout } } });
    setMessage(plur(locale, e.enlarged, grown, { size: Math.max(...Object.values(sizes)) }));
  }

  /** Puts fields that have text but no block back on the label, then shows the first one selected. */
  function placeMissing(keys: string[]) {
    const wanted = keys.map((key) => ({ key, label: fields.find((f) => f.key === key)?.label }));
    const { layout, placed } = placeFields(layoutOf(content, design.template, line), content, design.template, line, wanted, fallbackPanel);
    if (!placed.length) return;
    change({ ...content, artwork: { ...artwork, layout: { ...artwork.layout, unit: layout } } });
    const first = keys[0]!;
    const sides = [...new Set(keys.map((key) => {
      const block = layout.elements.find((item) => item.field === key);
      return block ? SIDE_NAMES[Math.min(2, Math.floor(((block.x + block.w / 2) / (Number(design.template.widthMm) || 170)) * 3))] : "";
    }).filter(Boolean))].join(e.and);
    setMessage(keys.length > 1
      ? plur(locale, e.placedMany, keys.length, { sides })
      : fmt(e.placedOne, { name: wanted[0]!.label ?? e.theBlock, sides }));
    setStep(stepOf(first));
    requestField(first);
  }

  const marketRef = { code: design.market.code, name: design.market.name };
  /** The "?" guide of a field, with the market template's wording to start from. */
  const helpFor = (key: string, label: string) => (
    <FieldHelp field={key} label={label} market={marketRef} required={requiredFields.some((f) => f.key === key)}
      templateText={templateCopy[key]} current={content.fields[key] ?? ""}
      onUseTemplate={editable ? (text) => change({ ...content, fields: { ...content.fields, [key]: text } }) : undefined} />
  );

  const fieldList = (
    <div className="grid gap-3">
      {editable && stepEmpty.length > 0 && (
        <button type="button" className="btn btn-outline justify-self-start" disabled={busy} onClick={() => change({
          ...content,
          fields: { ...content.fields, ...Object.fromEntries(stepEmpty.map(({ key }) => [key, templateCopy[key]])) },
        })}>
          {plur(locale, e.fillEmpty, stepEmpty.length, { market: design.market.name })}
        </button>
      )}
      {stepFields.map(({ key, label }) => {
        const own = live?.filter((r) => r.field === key) ?? [];
        const problem = live ? own.find((r) => r.status === "error") ?? own.find((r) => r.status === "warning") : undefined;
        const stored = issues.find((i) => i.field === key);
        const issue = live
          ? problem && { message: checkMessage(t, problem, label, marketLabel), severity: problem.status === "warning" ? "warning" as const : undefined }
          : stored && { message: checkMessage(t, stored, label, marketLabel), severity: stored.severity };
        const value = content.fields[key] ?? "";
        return (
          <label key={key} className="field studio-field-with-help">
            <span className="studio-field-head">{label}</span>
            {helpFor(key, label)}
            <textarea id={`field-${key}`} className="input py-2"
              rows={Math.min(10, Math.max(1, value.split("\n").length, Math.ceil(value.length / 48)))}
              value={value} disabled={!editable || busy} maxLength={2000} placeholder={templateCopy[key]}
              onChange={(event) => change({ ...content, fields: { ...content.fields, [key]: event.target.value } })} />
            {editable && (
              <PlaceholderFill text={value} idKey={key} onChange={(text) => change({ ...content, fields: { ...content.fields, [key]: text } })} />
            )}
            {editable && (
              <TranslateHelp field={key} label={label} text={value} marketLanguages={design.market.languages} marketName={design.market.name}
                onChange={(text) => change({ ...content, fields: { ...content.fields, [key]: text } })} />
            )}
            {key === "barcode" && (
              <BarcodeHint text={value} market={{ code: design.market.code, name: design.market.name }}
                olivedBrand={Boolean(line) || slug === "oussoul"}
                onChange={editable ? (text) => change({ ...content, fields: { ...content.fields, barcode: text } }) : undefined} />
            )}
            {problem?.code === "notPlaced" && editable ? (
              <span className="flex flex-wrap items-center gap-2 font-normal text-danger">
                {e.notOnLabel}
                <button type="button" className="studio-place" disabled={busy} onClick={(event) => { event.preventDefault(); placeMissing([key]); }}>{e.addToLabel}</button>
              </span>
            ) : issue ? <span className={`font-normal ${issue.severity === "warning" ? "text-gold" : "text-danger"}`}>{issue.message}</span>
              : live && own.length > 0 && <span className="font-normal text-success">{fmt(e.okFor, { market: design.market.name })}</span>}
          </label>
        );
      })}
    </div>
  );

  const saveLabel = dirty ? e.save : e.saved;
  const autosaveNote = autosave.state === "saving" ? e.autosaving
    : autosave.state === "saved" && !dirty ? e.autosaved
      : autosave.state === "error" ? fmt(e.autosaveFailed, { error: autosave.error }) : "";

  const navigation = (
    <div className="ws-bar">
      {previous && <button type="button" className="btn btn-outline" disabled={busy} onClick={() => goTo(previous)}>{e.back}</button>}
      {editable && <button type="button" className="btn btn-outline" disabled={busy || !dirty} onClick={() => run("save")}>{saveLabel}</button>}
      {message ? <p role="status" className="text-sm text-mid">{message}</p>
        : autosaveNote && <p role="status" className={`text-xs ${autosave.state === "error" ? "text-danger" : "text-mid"}`}>{autosaveNote}</p>}
      <span className="ws-spacer" />
      {next && (
        <button type="button" className="btn" disabled={busy} onClick={() => goTo(next)}>
          {next === "front" ? e.nextFront : next === "sides" ? e.nextSides : e.nextReview}
        </button>
      )}
    </div>
  );

  const sentBackByCheck = design.status === "CHANGES_REQUESTED" && !review && validation && !validation.passed;

  return (
    <div className="grid gap-4">
      <div className="card studio-steps-bar"><Steps current={step} onSelect={goTo} available={ORDER} /></div>

      {design.status === "CHANGES_REQUESTED" && review && (
        <p role="status" className="rounded-xl border border-danger/30 bg-white p-3 text-sm text-danger">
          {review.comment ? fmt(e.changesAskedWith, { comment: review.comment }) : e.changesAsked}
        </p>
      )}
      {sentBackByCheck && (
        <p role="status" className="rounded-xl border border-danger/30 bg-white p-3 text-sm text-danger">{e.checkSentBack}</p>
      )}
      {rules?.draft && (
        <p role="note" className="rounded-xl border border-gold/40 bg-sand p-3 text-sm">
          <strong>{e.draftMarketTitle}</strong> {e.draftMarket}
        </p>
      )}

      {step === "details" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="card grid gap-4">
            <h2 className="text-3xl">{e.detailsTitle}</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-mid">{e.product}</dt><dd>{variant.product.name}</dd>
              <dt className="text-mid">{e.format}</dt><dd>{variant.name} · {design.template.name}</dd>
              <dt className="text-mid">{e.market}</dt><dd>{design.market.name} · {design.market.languages.join(" / ") || e.languagesToConfirm}</dd>
            </dl>
            <fieldset className="grid gap-3" disabled={!editable || busy}>
              <label className="field">{e.saleLocation}
                <input id="field-saleLocation" className="input" value={content.fields.saleLocation ?? ""} maxLength={160} placeholder={e.saleLocationPlaceholder}
                  onChange={(event) => change({ ...content, fields: { ...content.fields, saleLocation: event.target.value } })} />
              </label>
              <label className="field">{e.salesChannel}
                <select id="field-salesChannel" className="input" value={content.fields.salesChannel ?? ""}
                  onChange={(event) => change({ ...content, fields: { ...content.fields, salesChannel: event.target.value } })}>
                  <option value="">{t.channels.choose}</option>
                  {CHANNELS.map((channel) => <option key={channel} value={channel}>{t.channels[channel] ?? channel}</option>)}
                </select>
              </label>
              {fieldList}
              <div className="grid grid-cols-2 gap-4">
                {(["primary", "secondary"] as const).map((key) => (
                  <label key={key} className="field">
                    {key === "primary" ? e.labelColour : e.accentColour}
                    <input type="color" className="input cursor-pointer p-1" value={content.colors[key]}
                      onChange={(event) => change({ ...content, colors: { ...content.colors, [key]: event.target.value } })} />
                  </label>
                ))}
              </div>
            </fieldset>
            {navigation}
          </div>
          <PackagingPreview key="details" content={content} template={design.template} part="unit" face={face} onFace={setFace}
            marketCode={design.market.code} initialView="3d" initialYaw={-35} />
        </div>
      )}

      {(step === "front" || step === "sides") && (
        <div className="studio-workspace">
          <LabelEditor key={`${step}${reveal ? "-reveal" : ""}`} focus={step} content={content} reveal={reveal}
            textRule={textRule}
            issues={live ? {
              errors: live.filter((r) => r.status === "error" && r.labelKey !== "overlap" && r.field && stepFields.some((f) => f.key === r.field)).length,
              warnings: live.filter((r) => r.status === "warning" && r.labelKey !== "fold" && r.labelKey !== "margin" && r.field && stepFields.some((f) => f.key === r.field)).length,
            } : undefined} template={design.template} line={line} editable={editable && !busy}
            market={marketRef} fieldHelp={(key) => helpFor(key, fields.find((f) => f.key === key)?.label ?? fieldName(t, key))}
            fields={stepFields} onChange={change}
            header={
              <div className="ws-head">
                <h2>{step === "front" ? e.frontTitle : e.sidesTitle}</h2>
                <p>{step === "front" ? e.frontLead : e.sidesLead}</p>
              </div>
            }
            footer={navigation}
            sidebar={
              <div className="grid gap-3">
                <StepGuide step={step} />
                <h3 className="ws-section-title">{step === "front" ? e.frontFields : e.sidesFields}</h3>
                {fieldList}
                <hr className="border-line" />
              </div>
            } />
          <div className="ws-right">
            {editable && (
              <div className="card p-4">
                <MarketChecklist designId={design.id} content={content} only={stepFields.map(({ key }) => key)} marketLabel={marketLabel}
                  onField={openField} onResults={setLive} onPlace={editable ? placeMissing : undefined} onTextSize={editable ? fixTextSize : undefined}
                  title={step === "front" ? e.checksFront : e.checksSides} />
              </div>
            )}
            <PackagingPreview key={step} content={content} template={design.template} part="unit" face={face} onFace={setFace}
              marketCode={design.market.code} initialView="3d" initialYaw={step === "front" ? 0 : 90}
              title={step === "front" ? e.frontOnBottle : e.sidesOnBottle} />
          </div>
        </div>
      )}

      {step === "review" && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div className="card grid content-start gap-4">
            <h2 className="text-3xl">{e.reviewTitle}</h2>
            <p className="text-sm text-mid">{e.reviewLead}</p>
            {editable && <MarketChecklist designId={design.id} content={content} marketLabel={marketLabel} onField={openField} onResults={setLive} onPlace={placeMissing} onTextSize={fixTextSize} />}
            <DesignMessages path={`/designs/${design.id}`} side="client" />
            <p className="text-sm text-mid">
              {fmt(e.complianceNote, { market: design.market.name })}
              {rules?.source && <> <a href={rules.source} target="_blank" rel="noreferrer" className="underline">{e.officialSource}</a>.</>}
            </p>
            {design.template.kind === "BOTTLE_LABEL" && (
              <details>
                <summary className="cursor-pointer text-sm font-medium">{e.labelHeight}</summary>
                <fieldset className="mt-3 grid gap-3" disabled={!editable || busy}>
                  <label className="field">{fmt(e.labelOffset, { n: labelFit.offset })}
                    <input type="range" min={0} max={Math.min(55, 100 - labelFit.height)} value={labelFit.offset}
                      onChange={(event) => change({ ...content, artwork: { ...artwork, labelFit: { ...labelFit, offset: Number(event.target.value) } } })} />
                  </label>
                  <label className="field">{fmt(e.labelHeightValue, { n: labelFit.height })}
                    <input type="range" min={30} max={Math.min(90, 100 - labelFit.offset)} value={labelFit.height}
                      onChange={(event) => change({ ...content, artwork: { ...artwork, labelFit: { ...labelFit, height: Number(event.target.value) } } })} />
                  </label>
                </fieldset>
              </details>
            )}
            <details>
              <summary className="cursor-pointer text-sm font-medium">{e.boxAndCase}</summary>
              <fieldset className="mt-3 grid gap-3" disabled={!editable || busy}>
                <div className="studio-segment flex-wrap" aria-label={e.packagingComponent}>
                  {PARTS.filter((item) => item !== "unit").map((item) => (
                    <button type="button" aria-pressed={part === item} key={item} onClick={() => { setPart(item); setFace("front"); }}>{t.preview.parts[item]}</button>
                  ))}
                </div>
                <label className="field"><span>{fmt(e.faceText, { face: e.faces[face] ?? face })}</span>
                  <textarea className="input py-2" rows={4} maxLength={500} value={panel.text} onChange={(event) => changePanel({ ...panel, text: event.target.value })} />
                </label>
                {(["x", "y", "size"] as const).map((key) => (
                  <label className="field" key={key}>
                    {fmt(key === "x" ? e.horizontal : key === "y" ? e.vertical : e.typeScale, { n: panel[key] })}
                    <input type="range" min={key === "size" ? 4 : 5} max={key === "size" ? 22 : 95} step="1"
                      value={panel[key]} onChange={(event) => changePanel({ ...panel, [key]: Number(event.target.value) })} />
                  </label>
                ))}
                <label className="field">{e.typeface}
                  <select className="input" value={artwork.font} onChange={(event) => change({ ...content, artwork: { ...artwork, font: event.target.value as Artwork["font"] } })}>
                    <option value="serif">{e.fontSerif}</option><option value="sans">{e.fontSans}</option><option value="mono">{e.fontMono}</option>
                  </select>
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn btn-outline" onClick={() => setLibrary(true)}>{artwork.logo ? e.changeBoxLogo : e.chooseBoxLogo}</button>
                  {artwork.logo && <button type="button" className="btn btn-outline" onClick={() => {
                    const remaining = { ...artwork };
                    delete remaining.logo;
                    change({ ...content, artwork: remaining });
                  }}>{e.removeLogo}</button>}
                </div>
                {(artwork.logo || line || slug === "oussoul" || content.fields.brandName === "Oussoul") && (
                  <div className="grid gap-3">
                    {(["x", "y", "size"] as const).map((key) => (
                      <label className="field" key={key}>{fmt(key === "x" ? e.logoHorizontal : key === "y" ? e.logoVertical : e.logoScale, { n: logoPlacement[key] })}
                        <input type="range" min={key === "x" ? 15 : key === "y" ? 0 : 8} max={key === "x" ? 85 : key === "y" ? 80 : 70}
                          value={logoPlacement[key]} onChange={(event) => change({ ...content, artwork: {
                            ...artwork, logoPlacement: { ...logoPlacement, [key]: Number(event.target.value) },
                          } })} />
                      </label>
                    ))}
                  </div>
                )}
                <PackagingPreview key={part} content={content} template={design.template} part={part} face={face} onFace={setFace} marketCode={design.market.code} />
              </fieldset>
            </details>
            {library && <AssetLibrary onClose={() => setLibrary(false)} onPick={(url) => {
              change({ ...content, artwork: { ...artwork, logo: url } });
              setLibrary(false);
            }} />}

            {(sent || design.status === "SUBMITTED" || design.status === "APPROVED") && (
              <div role="status" className="studio-done">
                <span className="studio-done-icon" aria-hidden="true">✓</span>
                <div className="grid gap-1">
                  <strong>{design.status === "APPROVED" ? e.approvedTitle : e.sentTitle}</strong>
                  <span className="text-sm">
                    {design.status === "APPROVED" ? review?.comment || e.approvedText : e.sentText}
                  </span>
                  <span className="mt-2 flex flex-wrap gap-2">
                    <Link href="/studio/designs" className="btn">{e.backToStudio}</Link>
                    <Link href="/studio/designs/new" className="btn btn-outline">{e.startNew}</Link>
                  </span>
                </div>
              </div>
            )}
            {checking && <p role="status" className="text-sm text-mid">{e.checking}</p>}
            {design.status === "SUBMITTED" && validation?.passed && (
              <p role="status" className="text-sm text-success">{e.waiting}</p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn btn-outline" disabled={busy} onClick={() => goTo("sides")}>{e.back}</button>
              {editable && <button type="button" className="btn" disabled={busy} onClick={() => run("submit")}>{e.submit}</button>}
              {editable && <button type="button" className="btn btn-outline" disabled={busy || !dirty} onClick={() => run("save")}>{dirty ? e.save : e.savedShort}</button>}
              {message ? <p role="status" className="text-sm text-mid">{message}</p>
                : autosaveNote && <p role="status" className="text-xs text-mid">{autosaveNote}</p>}
              <Link href="/studio/designs" className="ms-auto text-sm font-medium text-olive underline-offset-4 hover:underline">{e.myDesigns}</Link>
            </div>
          </div>
          <PackagingPreview key="review" content={content} template={design.template} part="unit" face={face} onFace={setFace}
            marketCode={design.market.code} initialView="3d" initialYaw={-35} />
        </div>
      )}
    </div>
  );
}
