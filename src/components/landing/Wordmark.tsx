"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Where each letter starts its entrance: x and y in em, tilt in degrees. */
const SCATTER: [number, number, number][] = [
  [-0.35, -0.55, -18],
  [0.2, 0.75, 14],
  [-0.12, -0.9, 24],
  [0.3, 0.65, -16],
  [-0.22, -0.7, 12],
  [0.38, 0.55, -22],
];

const ENTRANCE_MS = 3000;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * The big hero wordmark. Everything here is decoration (aria-hidden), driven from one effect:
 * - on load the letters fly in (on the inner span, so the hops never replay it)
 * - near the cursor they lift and lean away, the closest turn gold, and sparkles trail the cursor
 * - left alone, a letter hops now and then
 * Clicking does nothing.
 */
export function Wordmark({ text }: { text: string }) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const fxRef = useRef<HTMLSpanElement>(null);
  const letters = Array.from(text);

  useEffect(() => {
    const root = rootRef.current;
    const layer = fxRef.current;
    if (!root || !layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const outers = Array.from(root.querySelectorAll<HTMLElement>(".ld-wm-l"));
    const inners = outers.map((o) => o.firstElementChild as HTMLElement);
    const mountedAt = performance.now();
    let lastActive = performance.now();
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let lastSparkle = 0;

    const spawn = (className: string, x: number, y: number, vars: Record<string, string> = {}) => {
      const p = document.createElement("span");
      p.className = className;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      for (const [k, v] of Object.entries(vars)) p.style.setProperty(k, v);
      p.addEventListener("animationend", () => p.remove(), { once: true });
      layer.appendChild(p);
      return p;
    };
    const local = (e: { clientX: number; clientY: number }) => {
      const box = root.getBoundingClientRect();
      return { x: e.clientX - box.left, y: e.clientY - box.top };
    };

    /* ---- Cursor: lift, lean, gold, sparkles ---- */
    const update = () => {
      frame = 0;
      const size = parseFloat(getComputedStyle(root).fontSize);
      for (const s of outers) {
        const b = s.getBoundingClientRect();
        let f = 0;
        let dx = 0;
        if (pointer) {
          dx = pointer.x - (b.left + b.width / 2);
          const dy = pointer.y - (b.top + b.height / 2);
          f = Math.max(0, 1 - Math.hypot(dx, dy) / (size * 0.9));
        }
        s.style.setProperty("--mx", `${(-Math.sign(dx) * f * size * 0.06).toFixed(1)}px`);
        s.style.setProperty("--my", `${(-f * size * 0.14).toFixed(1)}px`);
        s.style.setProperty("--mr", `${(-Math.sign(dx) * f * 12).toFixed(1)}deg`);
        s.style.setProperty("--ms", (1 + f * 0.1).toFixed(3));
        s.classList.toggle("is-near", f > 0.45);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      lastActive = performance.now();
      schedule();
      if (lastActive - lastSparkle > 45) {
        lastSparkle = lastActive;
        const { x, y } = local(e);
        spawn("ld-wm-spark", x + rand(-8, 8), y + rand(-8, 8), { "--sx": `${rand(-24, 24).toFixed(0)}px` });
      }
    };
    const onLeave = () => {
      pointer = null;
      schedule();
    };

    /* ---- Left alone: a letter hops now and then ---- */
    const idle = window.setInterval(() => {
      const now = performance.now();
      if (now - mountedAt < ENTRANCE_MS || now - lastActive < 3000 || document.hidden) return;
      const box = root.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const el = inners[Math.floor(Math.random() * inners.length)]!;
      const r = rand(-14, 14);
      el.animate(
        [
          { transform: "none" },
          { transform: `translateY(-0.16em) rotate(${r}deg) scale(1.05, 0.96)`, offset: 0.4 },
          { transform: "translateY(0.02em) scale(1.04, 0.95)", offset: 0.7 },
          { transform: "none" },
        ],
        { duration: 800, easing: "cubic-bezier(0.3, 1.3, 0.5, 1)" },
      );
    }, 2600);

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    return () => {
      window.clearInterval(idle);
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    // dir="ltr": each letter is its own inline block, and a right-to-left page (Arabic) would lay them out reversed.
    <p ref={rootRef} className="ld-wordmark" aria-hidden="true" dir="ltr">
      {letters.map((ch, i) => {
        const [x, y, r] = SCATTER[i % SCATTER.length]!;
        return (
          <span
            key={i}
            className="ld-wm-l"
            style={{ "--i": i, "--x": `${x}em`, "--y": `${y}em`, "--r": `${r}deg` } as CSSProperties}
          >
            <span className="ld-wm-in">{ch}</span>
          </span>
        );
      })}
      <span ref={fxRef} className="ld-wm-fx" />
    </p>
  );
}
