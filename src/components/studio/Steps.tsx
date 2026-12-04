"use client";

import { useEditorText } from "@/lib/studio/i18n/editor-client";

/** The steps of a packaging project, from choosing the product to the final 3D check. */
export const PROJECT_STEPS = ["product", "details", "front", "sides", "review"] as const;
export type ProjectStep = (typeof PROJECT_STEPS)[number];

/** The step bar at the top of the project. Steps that can be opened are buttons. */
export function Steps({ current, onSelect, available }: {
  current: ProjectStep;
  onSelect?: (step: ProjectStep) => void;
  /** Steps the client can open from here. */
  available: ProjectStep[];
}) {
  const t = useEditorText().steps;
  const index = PROJECT_STEPS.indexOf(current);
  return (
    <nav aria-label={t.label}>
      <ol className="studio-steps">
        {PROJECT_STEPS.map((step, n) => {
          const state = n < index ? "done" : n === index ? "current" : "next";
          const open = available.includes(step) && step !== current && onSelect;
          const label = (
            <>
              <span className="studio-step-number" aria-hidden="true">{state === "done" ? "✓" : n + 1}</span>
              <span>{t[step]}</span>
            </>
          );
          return (
            <li key={step} data-state={state} aria-current={state === "current" ? "step" : undefined}>
              {open ? <button type="button" onClick={() => onSelect(step)}>{label}</button> : <span>{label}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
