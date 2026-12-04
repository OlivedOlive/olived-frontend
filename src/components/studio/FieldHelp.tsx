"use client";

import { fieldGuide } from "@/lib/studio/field-guides";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt, rich } from "@/lib/studio/i18n/format";

/**
 * The "?" guide of one label field: where it goes, what it is, how to write it for this market, whether the
 * market requires it, what can be changed, and the market template's wording to start from.
 */
export function FieldHelp({ field, label, market, required, templateText, current, onUseTemplate }: {
  field: string;
  label: string;
  market: { code: string; name: string };
  required: boolean;
  /** The market template's wording for this field. */
  templateText?: string;
  current?: string;
  onUseTemplate?: (text: string) => void;
}) {
  const text = useEditorText();
  const t = text.help;
  const guide = fieldGuide(text.guides, field, market.code);
  if (!guide) return null;
  return (
    <details className="studio-field-help" onClick={(e) => e.stopPropagation()}>
      <summary aria-label={fmt(t.guide, { label })} title={fmt(t.howTo, { label })}>?</summary>
      <div className="studio-field-help-body">
        <div className="flex flex-wrap gap-1.5">
          <span className="studio-field-side" data-side={guide.side}>{t.sides[guide.side]}</span>
          <span className={`studio-field-need ${required ? "studio-field-need-yes" : ""}`}>
            {required ? fmt(t.requiredFor, { market: market.name }) : t.optional}
          </span>
        </div>
        <p>{guide.what}</p>
        <ul>{guide.how.map((line) => <li key={line}>{line}</li>)}</ul>
        {guide.note && <p className="studio-field-note"><strong>{market.name}:</strong> {guide.note}</p>}
        {guide.edit && <p className="studio-field-edit"><strong>{t.youCanChange}</strong> {guide.edit}</p>}
        {templateText && (
          <div className="studio-field-template">
            <span>{fmt(t.templateWording, { market: market.name })}</span>
            <q>{templateText}</q>
            {onUseTemplate && templateText !== current && (
              <button type="button" className="studio-place" onClick={(e) => { e.preventDefault(); onUseTemplate(templateText); }}>
                {t.useWording}
              </button>
            )}
          </div>
        )}
      </div>
    </details>
  );
}

/** What a step's label sides hold, and what the client can change there. */
export function StepGuide({ step }: { step: "front" | "sides" }) {
  const text = useEditorText();
  const guide = text.stepGuides[step];
  return (
    <details className="studio-step-guide">
      <summary>{guide.title}</summary>
      <div className="studio-step-guide-body">
        <span className="ws-section-title">{text.help.onThisSide}</span>
        <ul>{guide.holds.map((line) => <li key={line}>{line}</li>)}</ul>
        <span className="ws-section-title">{text.help.whatYouCanChange}</span>
        <ul>{guide.edit.map((line) => <li key={line}>{line}</li>)}</ul>
        <p className="text-mid">{rich(text.help.openQuestion, { mark: <strong>?</strong> })}</p>
      </div>
    </details>
  );
}
