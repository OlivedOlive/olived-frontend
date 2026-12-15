"use client";

import { useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";

const sentences = (text: string) => text.split(/(?<=[.。])\s*/).filter(Boolean);
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The company's statements on the card of the home page, one after the other. Each has its own
 * colour, which sweeps up over the previous one while the text arrives line by line. The bar of the
 * current statement fills while it is shown and, once full, brings the next one: whatever pauses
 * the bar (the button, the mouse, the keyboard focus) pauses the change too, and with reduced motion
 * nothing moves by itself. All statements share one place in the grid, so the card keeps its height.
 */
export function Statements({ items, labels }: { items: string[]; labels: { pause: string; play: string; previous: string; next: string } }) {
  const [{ current, before }, setShown] = useState<{ current: number; before: number | null }>({ current: 0, before: null });
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const show = (i: number) => {
    const next = (i + items.length) % items.length;
    if (next !== current) setShown({ current: next, before: current });
  };

  return (
    <div
      className={paused ? "ux-statements is-paused" : "ux-statements"}
      data-tone={current}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]!.clientX;
      }}
      onTouchEnd={(e) => {
        const moved = touchX.current === null ? 0 : e.changedTouches[0]!.clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(moved) < 45) return;
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        show(current + (moved < 0 !== rtl ? 1 : -1));
      }}
    >
      {before !== null && <span className="ux-statements-tint" data-tone={before} />}
      <span key={current} className={before === null ? "ux-statements-tint" : "ux-statements-tint is-arriving"} data-tone={current} />

      <svg className="ux-statements-mark" viewBox="0 0 34 24" aria-hidden="true">
        <path d="M14 1C6 4 1 9 1 16a7 7 0 1 0 7-7c1-3 3-5 7-6zM32 1c-8 3-13 8-13 15a7 7 0 1 0 7-7c1-3 3-5 7-6z" />
      </svg>
      <div className="ux-statements-stage">
        {items.map((text, i) => (
          <p key={text} className={i === current ? "is-on" : undefined} aria-hidden={i !== current}>
            {sentences(text).map((s, line) => (
              <span key={s} style={{ "--line": line } as CSSProperties}>
                {s}{" "}
              </span>
            ))}
          </p>
        ))}
      </div>

      <div className="ux-statements-nav">
        <div className="ux-statements-bars">
          {items.map((text, i) => (
            <button
              key={text}
              type="button"
              className={i < current ? "ux-statements-bar is-done" : "ux-statements-bar"}
              aria-label={`${i + 1}/${items.length}: ${sentences(text)[0]}`}
              aria-current={i === current ? "true" : undefined}
              onClick={() => show(i)}
            >
              <span>{i === current && <i onAnimationEnd={() => show(current + 1)} />}</span>
            </button>
          ))}
        </div>
        <p className="ux-statements-count" aria-hidden="true" dir="ltr">
          <strong>{pad(current + 1)}</strong> / {pad(items.length)}
        </p>
        <div className="ux-statements-buttons">
          <button type="button" className="ux-statements-pause" aria-label={paused ? labels.play : labels.pause} onClick={() => setPaused(!paused)}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              <path d={paused ? "M3 1.5v9l7-4.5z" : "M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z"} />
            </svg>
          </button>
          <button type="button" className="ux-statements-arrow" aria-label={labels.previous} onClick={() => show(current - 1)}>
            <ChevronLeft />
          </button>
          <button type="button" className="ux-statements-arrow" aria-label={labels.next} onClick={() => show(current + 1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
