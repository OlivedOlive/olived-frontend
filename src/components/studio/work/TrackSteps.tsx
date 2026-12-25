"use client";

import { useStudioI18n } from "@/lib/studio/i18n/client";
import { intlLocale } from "@/lib/studio/i18n/format";
import { SAMPLE_STEPS, TRACK_STEPS, type Track } from "@/lib/studio/types";

/** How far an order or a sample is: the steps with their days, then the container, the arrival and OLIVED's message. */
export function TrackSteps({ track, sample = false }: { track: Track | null; sample?: boolean }) {
  const { m, locale } = useStudioI18n();
  const t = m.work.mine;
  const steps = sample ? SAMPLE_STEPS : TRACK_STEPS;
  const reached = track?.step ? TRACK_STEPS.indexOf(track.step) : -1;
  // The days are stored without an hour: read as UTC, so nobody sees the day before.
  const day = (value: string) => new Date(`${value}T00:00:00Z`).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <div className="wk-track">
      <ol className="wk-steps" aria-label={t.stepsLabel}>
        {steps.map((step) => {
          const state = track?.step === step ? "now" : TRACK_STEPS.indexOf(step) < reached ? "done" : "next";
          const at = track?.at[step];
          return (
            <li key={step} data-state={state} aria-current={state === "now" ? "step" : undefined}>
              <strong>{t.steps[step]}</strong>
              <span>{at && state !== "next" ? day(at) : "\u00a0"}</span>
            </li>
          );
        })}
      </ol>
      {reached < 0 && <p className="text-sm text-mid">{t.waiting}</p>}
      {track && (track.container || track.eta) && (
        <dl className="wk-order-facts">
          {track.eta && track.step !== "DELIVERED" && <div><dt>{t.eta}</dt><dd>{day(track.eta)}</dd></div>}
          {track.container && <div><dt>{t.container}</dt><dd dir="ltr" className="wk-code">{track.container}</dd></div>}
        </dl>
      )}
      {track?.note && <div className="wk-order-reply"><strong>{m.work.oliveNote}</strong><p>{track.note}</p></div>}
    </div>
  );
}
