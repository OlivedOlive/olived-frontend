"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";

const SEEN_KEY = "olived.studio.tour.editor.v1";
/** What each step of the tour points at, in the order of the text's steps. */
const TARGETS = [".studio-steps-bar", ".le-workspace", ".le-rail", ".le-toolbar", ".ws-right"];
const START_EVENT = "olived:editor-tour";

/** Starts the tour again (the "Tour" button of the editor). */
export function startEditorTour() {
  window.dispatchEvent(new Event(START_EVENT));
}

type Box = { top: number; left: number; width: number; height: number };

/**
 * A short tour of the label editor the first time someone opens it: each step lights up one part of
 * the page with a note next to it. Seen once per browser; the editor's "Tour" button shows it again.
 */
export function EditorTour() {
  const t = useEditorText().tour;
  const [step, setStep] = useState<number | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const [cardSize, setCardSize] = useState({ width: 320, height: 180 });

  // Only steps whose part is on the page (the checks column is not shown on every screen).
  const steps = TARGETS.map((selector, index) => ({ selector, ...t.steps[index]! }));

  useEffect(() => {
    const start = () => setStep(0);
    window.addEventListener(START_EVENT, start);
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!localStorage.getItem(SEEN_KEY)) timer = setTimeout(start, 900);
    } catch {
      // Storage blocked: no automatic tour.
    }
    return () => { window.removeEventListener(START_EVENT, start); clearTimeout(timer); };
  }, []);

  const shown = step === null || typeof document === "undefined" ? [] : steps.filter((s) => document.querySelector(s.selector));
  const current = step === null ? null : shown[Math.min(step, shown.length - 1)] ?? null;
  const selector = current?.selector ?? null;

  // Follows the part being shown while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!selector) return;
    const element = document.querySelector(selector);
    if (!element) return;
    element.scrollIntoView({ block: "center", behavior: "smooth" });
    const measure = () => {
      const r = element.getBoundingClientRect();
      setBox({ top: r.top, left: r.left, width: r.width, height: r.height });
      if (card.current) setCardSize({ width: card.current.offsetWidth, height: card.current.offsetHeight });
    };
    measure();
    const timer = setInterval(measure, 250);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => { clearInterval(timer); window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure, true); };
  }, [selector]);

  function finish() {
    try { localStorage.setItem(SEEN_KEY, "1"); } catch { /* Storage blocked. */ }
    setStep(null);
    setBox(null);
  }

  useEffect(() => {
    if (step === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish();
      if (event.key === "ArrowRight") setStep((s) => (s === null ? s : Math.min(s + 1, shown.length - 1)));
      if (event.key === "ArrowLeft") setStep((s) => (s === null ? s : Math.max(0, s - 1)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, shown.length]);

  if (step === null || !current || !box) return null;
  const index = Math.min(step, shown.length - 1);
  const last = index === shown.length - 1;
  const pad = 8;
  // The note goes below the part when there is room, else above, else beside it; always on screen.
  const below = box.top + box.height + pad + 12 + cardSize.height < window.innerHeight;
  const above = box.top - pad - 12 - cardSize.height > 0;
  const top = below ? box.top + box.height + pad + 12 : above ? box.top - pad - 12 - cardSize.height : Math.max(12, window.innerHeight - cardSize.height - 12);
  const left = Math.min(Math.max(12, box.left), window.innerWidth - cardSize.width - 12);

  return (
    <div className="studio-tour" role="dialog" aria-modal="true" aria-labelledby="studio-tour-title">
      <div className="studio-tour-spot" style={{ top: box.top - pad, left: box.left - pad, width: box.width + pad * 2, height: box.height + pad * 2 }} />
      <div ref={card} className="studio-tour-card" style={{ top, left }}>
        <span className="studio-tour-count">{fmt(t.count, { n: index + 1, total: shown.length })}</span>
        <h2 id="studio-tour-title">{current.title}</h2>
        <p>{current.text}</p>
        <div className="studio-tour-actions">
          <button type="button" className="studio-tour-skip" onClick={finish}>{t.skip}</button>
          <span className="flex gap-2">
            {index > 0 && <button type="button" className="btn btn-outline min-h-9 px-3 text-sm" onClick={() => setStep(index - 1)}>{t.back}</button>}
            <button type="button" className="btn min-h-9 px-4 text-sm" autoFocus onClick={() => (last ? finish() : setStep(index + 1))}>{last ? t.done : t.next}</button>
          </span>
        </div>
      </div>
    </div>
  );
}
