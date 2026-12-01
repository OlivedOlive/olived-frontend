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

/** The click effects, played in turn. Durations in ms, including the last letter's delay. */
const EFFECTS = [
  { name: "burst", ms: 1500 },
  { name: "flip", ms: 1400 },
  { name: "wave", ms: 1200 },
  { name: "shuffle", ms: 1500 },
  { name: "spin", ms: 1400 },
  { name: "rain", ms: 1500 },
  { name: "jelly", ms: 1300 },
  { name: "grow", ms: 1400 },
  { name: "shake", ms: 1000 },
] as const;
const MEGA_MS = 2200;
const HOLD_MS = 350; // pressing longer than this charges a big explosion
const COMBO_MS = 700; // clicks closer than this build a combo
const ENTRANCE_MS = 3000;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * The big hero wordmark. Everything here is decoration (aria-hidden), driven from one effect:
 * - on load the letters fly in (the inner span, so later effects never replay it)
 * - near the cursor they lift and lean away, the closest turn gold, and sparkles trail the cursor
 * - a click plays the next effect, pops the clicked letter and throws olives, leaves and drops;
 *   quick clicks count a combo
 * - pressing and holding charges the letters (they shake harder and harder), releasing explodes them
 * - left alone, a letter hops now and then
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
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t);
        fn();
      }, ms);
      timers.add(t);
    };
    const mountedAt = performance.now();
    let lastActive = performance.now();
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let turn = 0;
    let fxUntil = 0;
    let combo = 0;
    let lastClick = 0;
    let lastSparkle = 0;
    let press: { at: number; x: number; y: number } | null = null;
    let charging = false;
    let chargeFrame = 0;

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
      stopCharge();
      press = null;
    };

    /* ---- Click effects ---- */
    const throwPieces = (x: number, y: number, count: number, reach: number) => {
      for (let i = 0; i < count; i++) {
        const kind = i % 3 === 0 ? "leaf" : i % 3 === 1 ? "olive" : "drop";
        const angle = rand(0, Math.PI * 2);
        const dist = rand(reach * 0.3, reach);
        spawn(`ld-wm-p ld-wm-p-${kind}`, x, y, {
          "--tx": `${(Math.cos(angle) * dist).toFixed(0)}px`,
          "--ty": `${(Math.sin(angle) * dist - 40).toFixed(0)}px`,
          "--rot": `${rand(-260, 260).toFixed(0)}deg`,
          "--d": `${rand(0.75, 1.35).toFixed(2)}s`,
        });
      }
      spawn("ld-wm-ring", x, y);
    };
    const playFx = (name: string, ms: number, scale = 1) => {
      // Fresh random offsets for the burst, and mirrored places for the shuffle.
      const boxes = outers.map((o) => o.getBoundingClientRect());
      outers.forEach((s, i) => {
        s.style.setProperty("--bx", `${(rand(-0.6, 0.6) * scale).toFixed(2)}em`);
        s.style.setProperty("--by", `${(rand(-0.75, 0.25) * scale).toFixed(2)}em`);
        s.style.setProperty("--br", `${(rand(-70, 70) * scale).toFixed(0)}deg`);
        const j = outers.length - 1 - i;
        s.style.setProperty("--sx", `${(boxes[j]!.left - boxes[i]!.left).toFixed(0)}px`);
      });
      root.removeAttribute("data-fx");
      void root.offsetWidth; // restart when the same effect plays twice
      root.setAttribute("data-fx", name);
      fxUntil = performance.now() + ms;
      later(() => {
        if (performance.now() >= fxUntil - 20) root.removeAttribute("data-fx");
      }, ms);
    };
    const popLetter = (target: EventTarget | null) => {
      const outer = (target as HTMLElement | null)?.closest?.(".ld-wm-l");
      const inner = outer?.firstElementChild as HTMLElement | undefined;
      inner?.animate(
        [
          { transform: "none", color: "inherit" },
          { transform: "translateY(-0.28em) scale(1.35) rotate(-10deg)", color: "#e9c46a", offset: 0.35 },
          { transform: "translateY(0.04em) scale(0.92)", offset: 0.7 },
          { transform: "none", color: "inherit" },
        ],
        { duration: 700, easing: "cubic-bezier(0.3, 1.4, 0.5, 1)" },
      );
    };
    const showCombo = (x: number, y: number) => {
      const t = spawn("ld-wm-combo", x, y - 30);
      t.textContent = `×${combo}`;
      t.style.setProperty("--cs", String(Math.min(1 + combo * 0.12, 2)));
    };

    /* ---- Press and hold: charge, then explode ---- */
    const charge = () => {
      charging = true;
      root.setAttribute("data-charge", "");
      const tick = () => {
        if (!press) return;
        const power = Math.min((performance.now() - press.at - HOLD_MS) / 1200, 1);
        inners.forEach((el) => {
          const a = 0.01 + power * 0.05;
          el.style.transform = `translate(${rand(-a, a).toFixed(3)}em, ${rand(-a, a).toFixed(3)}em) rotate(${rand(-a * 120, a * 120).toFixed(1)}deg) scale(${(1 + power * 0.08).toFixed(3)})`;
        });
        root.style.setProperty("--power", power.toFixed(2));
        if (Math.random() < 0.25 + power * 0.5) {
          const b = root.getBoundingClientRect();
          spawn("ld-wm-spark ld-wm-spark-in", rand(0, b.width), rand(0, b.height), { "--sx": `${rand(-30, 30).toFixed(0)}px` });
        }
        chargeFrame = requestAnimationFrame(tick);
      };
      tick();
    };
    // A const, not a function declaration: onLeave above only calls it later, and TypeScript
    // keeps `root` narrowed to non-null inside arrow functions.
    const stopCharge = () => {
      cancelAnimationFrame(chargeFrame);
      if (!charging) return;
      charging = false;
      root.removeAttribute("data-charge");
      root.style.removeProperty("--power");
      inners.forEach((el) => (el.style.transform = ""));
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const { x, y } = local(e);
      press = { at: performance.now(), x, y };
      lastActive = press.at;
      later(() => {
        if (press && !charging && performance.now() - press.at >= HOLD_MS - 5) charge();
      }, HOLD_MS);
    };
    const onUp = (e: PointerEvent) => {
      if (!press) return;
      const { x, y } = local(e);
      const wasCharging = charging;
      const power = Number(root.style.getPropertyValue("--power") || 0);
      press = null;
      stopCharge();
      lastActive = performance.now();
      if (wasCharging) {
        playFx("mega", MEGA_MS, 1.6 + power);
        root.setAttribute("data-flash", "");
        later(() => root.removeAttribute("data-flash"), 600);
        throwPieces(x, y, Math.round(30 + power * 30), 260 + power * 220);
        combo = 0;
        return;
      }
      const now = performance.now();
      combo = now - lastClick < COMBO_MS ? combo + 1 : 1;
      lastClick = now;
      const fx = EFFECTS[turn++ % EFFECTS.length]!;
      playFx(fx.name, fx.ms);
      popLetter(e.target);
      throwPieces(x, y, 18 + Math.min(combo, 6) * 4, 200 + Math.min(combo, 6) * 25);
      if (combo >= 2) showCombo(x, y);
    };

    /* ---- Left alone: a letter hops now and then ---- */
    const idle = window.setInterval(() => {
      const now = performance.now();
      if (now - mountedAt < ENTRANCE_MS || now - lastActive < 3000 || now < fxUntil || document.hidden) return;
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
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onUp);
    return () => {
      window.clearInterval(idle);
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(frame);
      cancelAnimationFrame(chargeFrame);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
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
