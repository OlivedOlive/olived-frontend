"use client";

import { useEditorText } from "@/lib/studio/i18n/editor-client";

/** The steps of a packaging project, from choosing the product to the final 3D check. */
export const PROJECT_STEPS = ["product", "details", "front", "sides", "review"] as const;
export type ProjectStep = (typeof PROJECT_STEPS)[number];
/** The steps of a project whose label is already designed: upload it, then see the check. */
export const READY_STEPS = ["product", "details", "label", "result"] as const;
type AnyStep = ProjectStep | (typeof READY_STEPS)[number];

/** The step bar at the top of the project. Steps that can be opened are buttons. */
export function Steps<Step extends AnyStep = ProjectStep>({ steps, current, onSelect, available }: {
  /** The project's own steps, when it is not designed in the Studio. */
  steps?: readonly Step[];
  current: Step;
  onSelect?: (step: Step) => void;
  /** Steps the client can open from here. */
  available: Step[];
}) {
  const text = useEditorText();
  const t = { ...text.steps, label: text.steps.label, result: text.ready.result } as Record<AnyStep, string>;
  const all = steps ?? (PROJECT_STEPS as readonly string[] as readonly Step[]);
  const index = all.indexOf(current);
  return (
    <nav aria-label={text.steps.label}>
      <ol className="studio-steps">
        {all.map((step, n) => {
          const state = n < index ? "done" : n === index ? "current" : "next";
          const open = available.includes(step) && step !== current && onSelect;
          const label = (
            <>
              <span className="studio-step-number" aria-hidden="true">{state === "done" ? "✓" : n + 1}</span>
              <span>{step === "label" ? text.ready.step : t[step]}</span>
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
