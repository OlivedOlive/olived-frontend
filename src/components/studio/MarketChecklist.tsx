"use client";

import { useEffect, useRef, useState } from "react";
import { checkMessage, checkName } from "@/lib/studio/check-text";
import { requestField } from "@/lib/studio/focus-field";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt, plur } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import type { CheckResult, DesignContent } from "@/lib/studio/types";

const ORDER: CheckResult["status"][] = ["error", "warning", "unverified", "pass"];
const ICON: Record<CheckResult["status"], string> = { error: "✕", warning: "!", unverified: "?", pass: "✓" };
const TONE: Record<CheckResult["status"], string> = {
  error: "text-danger", warning: "text-gold", unverified: "text-mid", pass: "text-success",
};
/** How long a check that was just fixed stays in the open list, marked "Fixed". */
const FIXED_MS = 4000;
/**
 * A stable key for each result. A market can have two checks with the same name on the same field (a
 * required text and its wording, for example), so repeats are numbered in the order the server sends them.
 */
type Keyed = CheckResult & { key: string };
function withKeys(results: CheckResult[]): Keyed[] {
  const seen = new Map<string, number>();
  return results.map((result) => {
    const base = `${result.label}|${result.field ?? ""}`;
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    return { ...result, key: n ? `${base}|${n}` : base };
  });
}

/**
 * The market's checks, run on the unsaved design as the client types. Clicking a check that names a
 * field opens the step that edits it and selects the text to replace. A check fixed while typing turns
 * green and stays in view for a moment, so the client sees it pass.
 */
export function MarketChecklist({ designId, content, only, onField, onResults, onPlace, onTextSize, title, marketLabel }: {
  designId: string;
  /** The market's own name for a field, for fields the Studio has no translation of. */
  marketLabel?: (key: string) => string | undefined;
  content: DesignContent;
  /** Show only the checks of these fields (and the layout checks, which name no field). */
  only?: string[];
  /** Opens the step where a field is edited; the field then gets the focus. */
  onField?: (key: string) => void;
  /** Every result of the latest run, for messages next to the fields. */
  onResults?: (results: CheckResult[]) => void;
  /** Puts fields that have text but no block back on the label. */
  onPlace?: (fields: string[]) => void;
  /** Enlarges the blocks that are too small, to the size each needs. */
  onTextSize?: (sizes: Record<string, number>) => void;
  title?: string;
}) {
  const text = useEditorText();
  const t = text.checklist;
  const { locale } = useStudioI18n();
  const [raw, setResults] = useState<CheckResult[] | null>(null);
  // The content the shown results belong to: while it differs from the current one, a check is on its way.
  const [checkedFor, setCheckedFor] = useState<DesignContent | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [fixed, setFixed] = useState<Record<string, number>>({});
  const previous = useRef<Map<string, CheckResult["status"]>>(new Map());
  const report = useRef(onResults);
  useEffect(() => { report.current = onResults; });

  useEffect(() => {
    let current = true;
    let again: ReturnType<typeof setTimeout> | undefined;
    const timer = setTimeout(() => {
      void postJson<{ results: CheckResult[] }>(`/designs/${encodeURIComponent(designId)}/check`, { content }).then((result) => {
        if (!current) return;
        setFailed(!result.ok);
        if (!result.ok) {
          // A lost connection or a busy server: try again shortly rather than show stale results as current.
          again = setTimeout(() => setRetry((n) => n + 1), 3000);
          return;
        }
        const now = Date.now();
        const keyed = withKeys(result.data.results);
        const newlyFixed = keyed.filter((r) => r.status === "pass" && previous.current.has(r.key) && previous.current.get(r.key) !== "pass");
        previous.current = new Map(keyed.map((r) => [r.key, r.status]));
        if (newlyFixed.length) setFixed((list) => ({ ...list, ...Object.fromEntries(newlyFixed.map((r) => [r.key, now])) }));
        setResults(result.data.results);
        setCheckedFor(content);
        report.current?.(result.data.results);
      });
    }, 450);
    return () => {
      current = false;
      clearTimeout(timer);
      clearTimeout(again);
    };
  }, [designId, content, retry]);

  // "Fixed" marks fade after a few seconds.
  useEffect(() => {
    const keys = Object.keys(fixed);
    if (!keys.length) return;
    const timer = setTimeout(() => {
      const now = Date.now();
      setFixed((list) => Object.fromEntries(Object.entries(list).filter(([, at]) => now - at < FIXED_MS)));
    }, FIXED_MS);
    return () => clearTimeout(timer);
  }, [fixed]);

  // Keys are worked out when drawing, from the results as the server sent them.
  const all = raw && withKeys(raw);
  const results = all && only ? all.filter((r) => !r.field || only.includes(r.field)) : all;
  if (!results) return <p className="text-sm text-mid">{failed ? t.failed : t.checking}</p>;

  const checking = checkedFor !== content;
  const sorted = [...results].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  const count = (status: CheckResult["status"]) => results.filter((r) => r.status === status).length;
  const isFixed = (result: Keyed) => result.status === "pass" && result.key in fixed;
  const missing = onPlace ? [...new Set(results.filter((r) => r.code === "notPlaced" && r.field).map((r) => r.field!))] : [];
  const nameOf = (result: CheckResult) => checkName(text, result, marketLabel);
  const messageOf = (result: CheckResult) => checkMessage(text, result, nameOf(result), marketLabel);
  const focus = (field?: string) => {
    if (!field) return;
    onField?.(field);
    requestField(field);
  };

  return (
    <div className="grid gap-2" aria-live="polite">
      <p className="text-sm font-medium">
        {title && <span className="block">{title}</span>}
        {count("error") === 0 ? (only ? t.nothingHere : t.ready) : plur(locale, t.toFix, count("error"))}
        <span className="font-normal text-mid">
          {" "}· {plur(locale, t.passed, count("pass"))}{count("warning") ? ` · ${plur(locale, t.toConfirm, count("warning"))}` : ""}
          {count("unverified") ? ` · ${plur(locale, t.pending, count("unverified"))}` : ""}
        </span>
        <span className={`studio-checking ${checking || failed ? "" : "studio-checking-idle"}`} aria-hidden={!checking && !failed}>
          {failed ? t.retrying : checking ? t.checkingChanges : t.upToDate}
        </span>
      </p>
      {missing.length > 1 && (
        <button type="button" className="studio-place-all" onClick={() => onPlace!(missing)}>
          {plur(locale, t.addAll, missing.length)}
        </button>
      )}
      {[sorted.filter((r) => r.status !== "pass" || isFixed(r)), sorted.filter((r) => r.status === "pass" && !isFixed(r))].map((group, n) => {
        if (!group.length) return null;
        const list = (
          <ul className="grid gap-1.5">
            {group.map((result) => (
              <li key={result.key} className="studio-check-row">
                <button type="button" disabled={!result.field} onClick={() => focus(result.field)}
                  title={result.field && result.status !== "pass" ? t.goFix : undefined}
                  className={`studio-check flex w-full gap-2 rounded-lg px-2 py-1 text-start text-sm enabled:cursor-pointer enabled:hover:bg-sand ${isFixed(result) ? "studio-check-fixed" : ""}`}>
                  <span aria-hidden="true" className={`w-4 shrink-0 font-semibold ${TONE[result.status]}`}>{ICON[result.status]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{nameOf(result)}</span>
                    {isFixed(result) && <span className="studio-fixed-tag">{t.fixed}</span>}
                    {result.status !== "pass" && result.message && <span className="block text-mid">{messageOf(result)}</span>}
                  </span>
                  {result.field && result.status !== "pass" && !result.code && <span aria-hidden="true" className="studio-check-go">{t.fix}</span>}
                </button>
                {onTextSize && result.code === "textSize" && result.sizes && (
                  <button type="button" className="studio-place" onClick={() => onTextSize(result.sizes!)}
                    title={t.enlargeTitle}>
                    {t.enlarge}
                  </button>
                )}
                {onPlace && result.code === "notPlaced" && result.field && (
                  <button type="button" className="studio-place" onClick={() => onPlace([result.field!])} title={fmt(t.putBack, { name: nameOf(result) })}>
                    {t.addToLabel}
                  </button>
                )}
              </li>
            ))}
          </ul>
        );
        // Passed checks are folded away, so the list shows what still needs attention.
        return n === 0 ? <div key="open">{list}</div> : (
          <details key="passed">
            <summary className="cursor-pointer px-2 text-sm text-success">{plur(locale, t.passedFolded, group.length)}</summary>
            <div className="mt-1">{list}</div>
          </details>
        );
      })}
    </div>
  );
}
