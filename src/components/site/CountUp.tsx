"use client";

import { useEffect, useRef } from "react";

const DURATION = 1800;
const STAGGER = 140;

/**
 * Reads a figure made of one whole number, with its thousands separator and what is around it
 * ("1,500", "1.500", "40+"). Anything else ("250 ml to 5 L", "Sun · Grove · Organic") is not counted.
 */
function parse(value: string) {
  const m = /^([^\p{L}\d]*)(\d{1,3}(?:[.,\s'’]\d{3})+|\d+)([^\p{L}\d]*)$/u.exec(value);
  if (!m) return null;
  const [, before, digits, after] = m as unknown as [string, string, string, string];
  const separator = /\D/.exec(digits)?.[0] ?? "";
  const target = Number(digits.replace(/\D/g, ""));
  // A year ("1916") only runs through its last decades: counting from zero would make no sense.
  const isYear = !separator && target >= 1800 && target <= 2100;
  return {
    start: isYear ? target - 80 : 0,
    target,
    write: (n: number) => before + String(n).replace(/\B(?=(\d{3})+$)/g, separator) + after,
  };
}

/**
 * A key figure that counts up the first time it comes on screen. The page holds the real value:
 * it is there without a script, for search engines, in print and with reduced motion.
 */
export function CountUp({ value, index = 0 }: { value: string; index?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const figure = parse(value);
    if (!el || !figure || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { start, target, write } = figure;
    let frame = 0;

    // First pixel on screen: back to the start. Fully on screen: count. Gone before that: real value.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) {
          el.textContent = value;
          return;
        }
        el.textContent = write(start);
        if (entry!.intersectionRatio < 0.9) return;
        observer.disconnect();
        const begin = performance.now() + index * STAGGER;
        const step = (now: number) => {
          const p = Math.min(Math.max((now - begin) / DURATION, 0), 1);
          el.textContent = p === 1 ? value : write(Math.round(start + (target - start) * (1 - (1 - p) ** 4)));
          if (p < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: [0, 0.9] },
    );
    observer.observe(el);

    const showValue = () => {
      cancelAnimationFrame(frame);
      el.textContent = value;
    };
    window.addEventListener("beforeprint", showValue);
    return () => {
      observer.disconnect();
      window.removeEventListener("beforeprint", showValue);
      showValue();
    };
  }, [value, index]);

  return (
    <span ref={ref} className="ux-count-up">
      {value}
    </span>
  );
}
