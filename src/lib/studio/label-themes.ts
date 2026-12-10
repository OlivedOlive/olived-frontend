import type { LabelElement, LabelSize } from "./layout";

/**
 * Motifs inspired by countries and their culture, drawn with plain shapes (rectangles, ellipses, lines)
 * so the client can still recolour, move or delete them:
 * - Japan: cherry blossoms ("sakura"), manga speed lines and halftone dots ("manga"), overlapping waves ("seigaiha").
 * - United States: a film strip at the top and the foot ("filmstrip"), theatre bulbs round the front
 *   ("marquee"), stripes with a band of stars ("americana"), sun rays ("sunburst").
 * - Brazil: carnival confetti ("confetti"), Amazon leaves ("jungle").
 * - Spain: a football pitch ("pitch"), football-shirt stripes ("kit"), flamenco polka dots ("lunares").
 * - France: Breton stripes ("breton"), hearts ("hearts").
 * - Greece and Rome: the Greek key ("meander"), temple columns ("columns"), a laurel wreath ("laurel").
 * - Islamic art: rows of eight-pointed stars ("khatam").
 * - Mexico: papel picado bunting ("papel"). India: a mandala ("mandala"). China and Korea: lanterns ("lanterns").
 * - Italy and Scotland: gingham and tartan checks ("check"). Ghana: kente blocks ("kente").
 * - Türkiye: the blue eye ("nazar"). The Netherlands: tulips ("tulips").
 * Motifs sit at the edges of each panel (the text fits around them). Patterns that run behind the text
 * ("back" shapes) come with a panel of colour ("card") that holds the text, so it stays readable.
 */
export const THEME_KINDS = [
  "sakura", "manga", "seigaiha", "filmstrip", "marquee", "americana", "sunburst", "confetti", "jungle",
  "pitch", "kit", "lunares", "breton", "hearts", "meander", "columns", "laurel", "khatam", "papel",
  "mandala", "lanterns", "check", "kente", "nazar", "tulips",
] as const;
export type ThemeKind = typeof THEME_KINDS[number];
/** Theme motifs whose shapes run behind the text, on a panel of colour on every side. */
export const CARD_THEMES: ThemeKind[] = ["kit", "check"];

type Role = "card" | "tone" | "art" | "back";
type Add = (role: Role, name: string, e: Partial<LabelElement>) => void;

const r = (v: number) => Math.round(v * 100) / 100;
/** A fixed sequence of numbers between 0 and 1, so a motif looks the same every time. */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

export function themeShapes(kind: ThemeKind, tones: string[], card: { front: string; side: string }, { width, height: H }: LabelSize, add: Add) {
  const T = width / 3;
  const k = Math.min(1.4, Math.max(.75, Math.min(T, H) / 42));
  const tone = (i: number) => tones[i % Math.max(1, tones.length)] ?? "#1c1a16";
  const cards = (opacity = .94) => {
    for (const panel of [0, 1, 2]) {
      add("card", "Text panel", { x: r(panel * T + 2.4), y: 2.4, w: r(T - 4.8), h: r(H - 4.8), radius: 1.6, opacity, fill: panel === 1 ? card.front : card.side });
    }
  };
  /** A thin bar from one point to another. */
  const bar = (role: Role, name: string, x1: number, y1: number, x2: number, y2: number, thick: number, fill: string) => {
    const length = Math.hypot(x2 - x1, y2 - y1);
    add(role, name, {
      x: r((x1 + x2) / 2 - length / 2), y: r((y1 + y2) / 2 - thick / 2), w: r(length), h: r(thick), radius: r(thick / 2),
      rotation: r((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI), fill,
    });
  };
  const dot = (name: string, cx: number, cy: number, d: number, fill: string, role: Role = "art") =>
    add(role, name, { shape: "ellipse", x: r(cx - d / 2), y: r(cy - d / 2), w: r(d), h: r(d), fill });

  switch (kind) {
    case "sakura": {
      const blossom = (cx: number, cy: number, s: number) => {
        for (let i = 0; i < 5; i++) {
          const a = (i * 72 * Math.PI) / 180;
          const w = s * .42;
          const h = s * .58;
          add("art", "Petal", { shape: "ellipse", x: r(cx + Math.sin(a) * s * .3 - w / 2), y: r(cy - Math.cos(a) * s * .3 - h / 2), w: r(w), h: r(h), rotation: i * 72, fill: tone(0) });
        }
        dot("Blossom heart", cx, cy, s * .2, tone(1));
      };
      // A branch across the top corner of the front, in flower; two flowers at the foot; one on each side.
      bar("art", "Branch", T, 1.5 * k, T + T * .5, 7 * k, .7 * k, tone(2));
      bar("art", "Branch", T + T * .28, 4.3 * k, T + T * .38, 1.4 * k, .45 * k, tone(2));
      blossom(T + T * .2, 4.6 * k, 6 * k);
      blossom(T + T * .42, 6.6 * k, 4.6 * k);
      blossom(T + T * .34, 2.3 * k, 3.6 * k);
      blossom(2 * T - T * .16, H - 5 * k, 5.4 * k);
      blossom(2 * T - T * .36, H - 3.2 * k, 3.8 * k);
      blossom(T * .78, 4 * k, 4.4 * k);
      blossom(2 * T + T * .22, 4 * k, 4.4 * k);
      const rand = seeded(7);
      for (const panel of [0, 2]) {
        for (let i = 0; i < 2; i++) {
          add("art", "Petal", { shape: "ellipse", x: r(panel * T + T * (.2 + rand() * .6)), y: r(H - (3 + rand() * 4) * k), w: r(1.4 * k), h: r(2 * k), rotation: Math.round(rand() * 180), fill: tone(0) });
        }
      }
      break;
    }
    case "manga": {
      // Speed lines bursting down from above the front, halftone dots at the corners, a bold comic frame.
      const cx = T * 1.5;
      const cy = -H * .12;
      for (let i = 0; i < 13; i++) {
        const a = ((-66 + i * 11) * Math.PI) / 180;
        const from = H * .17 + (i % 2) * H * .02;
        const to = H * .27 - (i % 3) * H * .02;
        bar("art", "Speed line", cx + Math.sin(a) * from, cy + Math.cos(a) * from, cx + Math.sin(a) * to, cy + Math.cos(a) * to, (i % 2 ? .45 : .8) * k, tone(0));
      }
      for (const [panel, right] of [[1, true], [0, false], [2, true]] as const) {
        for (let row = 0; row < 3; row++) {
          for (let col = 0; col < 4 - row; col++) {
            const d = (2.1 - (row + col) * .38) * k;
            if (d <= .3) continue;
            const x = right ? (panel + 1) * T - 3 * k - col * 2.6 * k : panel * T + 3 * k + col * 2.6 * k;
            dot("Halftone dot", x, H - 3 * k - row * 2.6 * k, d, tone(1));
          }
        }
      }
      add("art", "Comic frame", { x: r(T + 1.6), y: 1.6, w: r(T - 3.2), h: r(H - 3.2), stroke: tone(0), strokeWidth: .9 });
      break;
    }
    case "seigaiha": {
      // Rows of overlapping rings along the foot of the label, like waves.
      const radius = Math.max(6, Math.min(T / 4.2, 18));
      const count = Math.ceil(width / (radius * 2)) + 1;
      for (const [row, y] of [[0, H - radius * .5], [1, H + radius * .2]] as const) {
        for (let i = 0; i < count; i++) {
          const x = i * radius * 2 + (row ? 0 : radius);
          if (x - radius > width) continue;
          [1, .7, .4].forEach((share, ring) => dot("Wave ring", x, y, radius * 2 * share, tone(ring + row)));
        }
      }
      break;
    }
    case "filmstrip": {
      const band = Math.min(9, Math.max(5, H * .075));
      const step = Math.max(5, width / 26);
      for (const top of [true, false]) {
        const y = top ? 0 : H - band;
        add("art", "Film strip", { x: 0, y: r(y), w: r(width), h: r(band), fill: tone(0) });
        for (let x = step / 2; x < width - 1; x += step) {
          add("art", "Sprocket hole", { x: r(x - step * .22), y: r(y + band * .3), w: r(step * .44), h: r(band * .4), radius: .4, fill: tone(1) });
        }
      }
      break;
    }
    case "marquee": {
      // Bulbs round the front, as on a theatre's sign.
      const x0 = T + 2.6;
      const y0 = 2.6;
      const w = T - 5.2;
      const h = H - 5.2;
      add("art", "Marquee frame", { x: r(x0), y: y0, w: r(w), h: r(h), radius: 2, stroke: tone(0), strokeWidth: .8 });
      const perimeter = 2 * (w + h);
      const count = Math.min(40, Math.floor(perimeter / (4.4 * k)));
      for (let i = 0; i < count; i++) {
        let d = (i / count) * perimeter;
        let x: number;
        let y: number;
        if (d < w) { x = x0 + d; y = y0; } else if ((d -= w) < h) { x = x0 + w; y = y0 + d; } else if ((d -= h) < w) { x = x0 + w - d; y = y0 + h; } else { d -= w; x = x0; y = y0 + h - d; }
        dot("Bulb", x, y, 1.7 * k, i % 2 ? tone(1) : tone(2));
      }
      break;
    }
    case "americana": {
      const stripes = Math.min(14, Math.max(7, H * .1));
      const each = stripes / 7;
      for (let i = 0; i < 7; i++) add("art", "Stripe", { x: 0, y: r(H - stripes + i * each), w: r(width), h: r(each), fill: i % 2 ? tone(1) : tone(0) });
      const band = Math.min(11, Math.max(5, H * .075));
      add("art", "Star band", { x: 0, y: 0, w: r(width), h: r(band), fill: tone(2) });
      const count = Math.min(26, Math.floor(width / (6 * k)));
      for (let i = 0; i < count; i++) dot("Star", (i + .5) * (width / count), band / 2, 1.5 * k, tone(3));
      break;
    }
    case "sunburst": {
      const cx = T * 1.5;
      const d = Math.min(T * .38, H * .2);
      for (let i = 0; i < 15; i++) {
        const a = ((-70 + i * 10) * Math.PI) / 180;
        bar("art", "Sun ray", cx + Math.sin(a) * d * .62, -d * .15 + Math.cos(a) * d * .62, cx + Math.sin(a) * d * 1.18, -d * .15 + Math.cos(a) * d * 1.18, (i % 2 ? .5 : 1) * k, tone(0));
      }
      dot("Sun", cx, -d * .15, d, tone(1));
      break;
    }
    case "confetti": {
      const rand = seeded(19);
      for (let i = 0; i < 46; i++) {
        const panel = i % 3;
        const top = i % 2 === 0;
        const x = panel * T + T * (.06 + rand() * .88);
        const y = top ? (1.2 + rand() * 7) * k : H - (1.2 + rand() * 7) * k;
        const fill = tone(i);
        if (i % 3 === 0) dot("Confetti", x, y, 1.5 * k, fill);
        else add("art", "Confetti", { x: r(x - 1.3 * k), y: r(y - .45 * k), w: r(2.6 * k), h: r(.9 * k), rotation: Math.round(rand() * 180), fill });
      }
      break;
    }
    case "jungle": {
      // Big leaves leaning in from the corners, each with its midrib.
      const leaf = (cx: number, cy: number, w: number, turn: number, fill: string) => {
        add("art", "Leaf", { shape: "ellipse", x: r(cx - w / 2), y: r(cy - w * .19), w: r(w), h: r(w * .38), rotation: turn, fill });
        const a = (turn * Math.PI) / 180;
        bar("art", "Midrib", cx - Math.cos(a) * w * .42, cy - Math.sin(a) * w * .42, cx + Math.cos(a) * w * .42, cy + Math.sin(a) * w * .42, .35 * k, tone(2));
      };
      const w = Math.min(T * .55, 22);
      leaf(T + w * .32, w * .12, w, 32, tone(0));
      leaf(2 * T - w * .32, w * .12, w, -32, tone(1));
      leaf(T + w * .3, H - w * .12, w * .85, -28, tone(1));
      leaf(2 * T - w * .3, H - w * .12, w * .85, 28, tone(0));
      leaf(w * .32, w * .1, w * .8, 30, tone(1));
      leaf(3 * T - w * .32, w * .1, w * .8, -30, tone(0));
      break;
    }
    case "pitch": {
      // The lines of a football pitch on the front, faint behind the text, over mown stripes.
      const x0 = T + 3;
      const w = T - 6;
      const h = H - 6;
      for (let i = 0; i < 8; i++) if (i % 2) add("back", "Mown stripe", { x: r(T), y: r((i * H) / 8), w: r(T), h: r(H / 8), fill: tone(1), opacity: .35 });
      const line = { stroke: tone(0), strokeWidth: .45, opacity: .55 };
      add("back", "Touchline", { x: r(x0), y: 3, w: r(w), h: r(h), ...line });
      add("back", "Halfway line", { shape: "line", x: r(x0), y: r(H / 2 - .3), w: r(w), h: .6, ...line });
      add("back", "Centre circle", { shape: "ellipse", x: r(T * 1.5 - w * .21), y: r(H / 2 - w * .21), w: r(w * .42), h: r(w * .42), ...line });
      add("back", "Penalty area", { x: r(T + T * .2), y: 3, w: r(T * .6), h: r(H * .12), ...line });
      add("back", "Penalty area", { x: r(T + T * .2), y: r(3 + h - H * .12), w: r(T * .6), h: r(H * .12), ...line });
      break;
    }
    case "kit": {
      // Football-shirt stripes on every panel, under panels of colour that hold the text.
      for (let panel = 0; panel < 3; panel++) {
        for (let i = 0; i < 6; i++) add("back", "Shirt stripe", { x: r(panel * T + (i * T) / 6), y: 0, w: r(T / 6), h: r(H), fill: tone(i) });
      }
      cards(.95);
      break;
    }
    case "lunares": {
      const rand = seeded(29);
      for (let panel = 0; panel < 3; panel++) {
        for (let i = 0; i < 10; i++) {
          const top = i % 2 === 0;
          const d = (2.4 + rand() * 2.2) * k;
          dot("Polka dot", panel * T + T * (.08 + rand() * .84), top ? (1.6 + rand() * 4.4) * k : H - (1.6 + rand() * 4.4) * k, d, tone(i + panel));
        }
      }
      break;
    }
    case "breton": {
      const each = Math.max(.9, 1.1 * k);
      for (let i = 0; i < 5; i++) {
        add("art", "Breton stripe", { x: 0, y: r(1.2 + i * each * 2), w: r(width), h: r(each), fill: tone(0) });
        add("art", "Breton stripe", { x: 0, y: r(H - 1.2 - each - i * each * 2), w: r(width), h: r(each), fill: tone(0) });
      }
      break;
    }
    case "hearts": {
      const heart = (cx: number, cy: number, a: number, fill: string) => {
        add("art", "Heart", { x: r(cx - a / 2), y: r(cy - a / 2), w: r(a), h: r(a), rotation: 45, fill });
        const o = a / (2 * Math.SQRT2);
        dot("Heart", cx - o, cy - o, a, fill);
        dot("Heart", cx + o, cy - o, a, fill);
      };
      heart(T + T * .16, 4.2 * k, 3.2 * k, tone(0));
      heart(2 * T - T * .16, 4.2 * k, 3.2 * k, tone(1));
      heart(T * 1.5, H - 4.6 * k, 3.6 * k, tone(0));
      heart(T * .5, H - 4 * k, 2.6 * k, tone(1));
      heart(T * 2.5, H - 4 * k, 2.6 * k, tone(1));
      heart(T * .22, 3.8 * k, 2.2 * k, tone(0));
      heart(T * 2.78, 3.8 * k, 2.2 * k, tone(0));
      break;
    }
    case "meander": {
      // The Greek key, at the top and the foot of the front: a running spiral of square hooks.
      const u = Math.min(7.5, Math.max(4.2, 5 * k));
      const t = u * .14;
      const units = Math.min(8, Math.floor((T - 5) / u));
      const x0 = T + (T - units * u) / 2;
      for (const y0 of [2.2, H - 2.2 - u]) {
        add("art", "Key line", { x: r(x0), y: r(y0), w: r(units * u), h: r(t), fill: tone(0) });
        add("art", "Key line", { x: r(x0), y: r(y0 + u - t), w: r(units * u), h: r(t), fill: tone(0) });
        for (let i = 0; i < units; i++) {
          const x = x0 + i * u;
          add("art", "Key", { x: r(x + u * .1), y: r(y0 + u * .28), w: r(t), h: r(u * .72 - t), fill: tone(0) });
          add("art", "Key", { x: r(x + u * .1), y: r(y0 + u * .28), w: r(u * .72), h: r(t), fill: tone(0) });
          add("art", "Key", { x: r(x + u * .82 - t), y: r(y0 + u * .28), w: r(t), h: r(u * .38), fill: tone(0) });
          add("art", "Key", { x: r(x + u * .4), y: r(y0 + u * .66 - t), w: r(u * .42), h: r(t), fill: tone(0) });
        }
      }
      break;
    }
    case "columns": {
      // Two columns framing the front under a pediment, as on a Greek temple.
      const cw = Math.min(5.5, Math.max(3, 4 * k));
      const top = 3 + 4.5 * k;
      const foot = H - 3.5;
      for (const x of [T + 2.6, 2 * T - 2.6 - cw]) {
        add("art", "Capital", { x: r(x - cw * .3), y: r(top), w: r(cw * 1.6), h: r(1.4 * k), fill: tone(0) });
        add("art", "Column", { x: r(x), y: r(top + 1.4 * k), w: r(cw), h: r(foot - top - 2.6 * k), fill: tone(0) });
        add("art", "Flute", { x: r(x + cw * .3), y: r(top + 2.2 * k), w: .3, h: r(foot - top - 4.2 * k), fill: tone(1) });
        add("art", "Flute", { x: r(x + cw * .65), y: r(top + 2.2 * k), w: .3, h: r(foot - top - 4.2 * k), fill: tone(1) });
        add("art", "Base", { x: r(x - cw * .3), y: r(foot - 1.2 * k), w: r(cw * 1.6), h: r(1.2 * k), fill: tone(0) });
      }
      add("art", "Entablature", { x: r(T + 1.6), y: r(top - 1.1 * k), w: r(T - 3.2), h: r(1.1 * k), fill: tone(0) });
      bar("art", "Pediment", T + 1.8, top - 1.1 * k, T * 1.5, 2.2, .9 * k, tone(0));
      bar("art", "Pediment", T * 1.5, 2.2, 2 * T - 1.8, top - 1.1 * k, .9 * k, tone(0));
      add("art", "Step", { x: r(T + 1.6), y: r(foot), w: r(T - 3.2), h: r(1.1 * k), fill: tone(0) });
      break;
    }
    case "laurel": {
      // A wreath of leaves at the foot of the front, open at the top, round the net quantity.
      const R = Math.min(T * .3, H * .2);
      const cx = T * 1.5;
      const cy = H - R - 2.6;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const theta = ((30 + i * 17) * Math.PI) / 180;
          const x = cx + side * Math.cos(theta) * R;
          const y = cy + Math.sin(theta) * R;
          const turn = side * (90 - (30 + i * 17)) + side * 35;
          add("art", "Laurel leaf", { shape: "ellipse", x: r(x - 1.8 * k), y: r(y - .7 * k), w: r(3.6 * k), h: r(1.4 * k), rotation: Math.round(turn), fill: i % 2 ? tone(0) : tone(1) });
        }
      }
      break;
    }
    case "khatam": {
      // Rows of eight-pointed stars, two squares turned on each other, at the top and the foot of every panel.
      const s = Math.min(T / 5.5, 6.5 * k);
      const star = (cx: number, cy: number, fill: string) => {
        for (const turn of [0, 45]) add("art", "Star", { x: r(cx - s / 2), y: r(cy - s / 2), w: r(s), h: r(s), rotation: turn, fill });
        dot("Star heart", cx, cy, s * .38, tone(1));
      };
      for (let panel = 0; panel < 3; panel++) {
        for (let i = 0; i < 3; i++) {
          const cx = panel * T + T * (.2 + i * .3);
          star(cx, 2 + s * .7, tone(0));
          star(cx, H - 2 - s * .7, tone(0));
        }
      }
      break;
    }
    case "papel": {
      // Papel picado: flags on a string across the top of the label.
      const a = Math.min(5.5, 4 * k);
      const sy = 2.6 * k;
      add("art", "String", { x: 0, y: r(sy - .15), w: r(width), h: .3, fill: tone(tones.length - 1) });
      const step = a * 1.7;
      let i = 0;
      for (let x = step / 2; x < width; x += step, i++) {
        add("art", "Flag", { x: r(x - a / 2), y: r(sy + a / Math.SQRT2 - a / 2), w: r(a), h: r(a), rotation: 45, fill: tone(i % Math.max(1, tones.length - 1)) });
      }
      break;
    }
    case "mandala": {
      // Half a mandala rising from the foot of the front.
      const size = Math.min(T, H * .7);
      const cx = T * 1.5;
      const cy = H + .5;
      const ring = (radius: number, count: number, w: number, h: number, fill: string, from: number) => {
        for (let i = 0; i < count; i++) {
          const a = Math.PI + (Math.PI * (i + from)) / (count - 1 + from * 2);
          const x = cx + Math.cos(a) * radius;
          const y = cy + Math.sin(a) * radius;
          add("art", "Mandala petal", { shape: "ellipse", x: r(x - w / 2), y: r(y - h / 2), w: r(w), h: r(h), rotation: Math.round((((a * 180) / Math.PI + 90) % 360) - 180), fill });
        }
      };
      ring(size * .42, 11, size * .045, size * .045, tone(0), .5);
      ring(size * .31, 9, size * .07, size * .14, tone(1), .5);
      ring(size * .19, 7, size * .08, size * .16, tone(2), .5);
      dot("Mandala heart", cx, cy, size * .2, tone(0));
      break;
    }
    case "lanterns": {
      const lantern = (cx: number, w: number, drop: number) => {
        const h = w * 1.15;
        add("art", "Lantern string", { x: r(cx - .15), y: 0, w: .3, h: r(drop), fill: tone(2) });
        add("art", "Lantern cap", { x: r(cx - w * .3), y: r(drop), w: r(w * .6), h: r(w * .14), radius: .3, fill: tone(1) });
        add("art", "Lantern", { shape: "ellipse", x: r(cx - w / 2), y: r(drop + w * .08), w: r(w), h: r(h), fill: tone(0) });
        add("art", "Lantern cap", { x: r(cx - w * .3), y: r(drop + h), w: r(w * .6), h: r(w * .14), radius: .3, fill: tone(1) });
        add("art", "Tassel", { x: r(cx - .25), y: r(drop + h + w * .14), w: .5, h: r(w * .4), fill: tone(1) });
      };
      const w = Math.min(7, 5.5 * k);
      lantern(T + T * .2, w, 1.5 * k);
      lantern(2 * T - T * .2, w * .85, 3 * k);
      lantern(T * .5, w * .75, 1 * k);
      lantern(T * 2.5, w * .75, 1 * k);
      break;
    }
    case "check": {
      // Gingham (one colour) or tartan (two): see-through bands across and down, under panels holding the text.
      const step = Math.max(6, 7 * k);
      const tartan = tones.length > 1;
      for (let y = 0, i = 0; y < H; y += step, i++) add("back", "Check band", { x: 0, y: r(y), w: r(width), h: r(tartan && i % 2 ? step * .2 : step * .5), fill: tone(tartan ? i % 2 : 0), opacity: .38 });
      for (let x = 0, i = 0; x < width; x += step, i++) add("back", "Check band", { x: r(x), y: 0, w: r(tartan && i % 2 ? step * .2 : step * .5), h: r(H), fill: tone(tartan ? i % 2 : 0), opacity: .38 });
      cards(.94);
      break;
    }
    case "kente": {
      // Kente cloth: blocks of colour with a woven stripe, across the top and the foot of the label.
      const band = Math.min(12, Math.max(5, H * .08));
      const bw = T / 5;
      for (const y of [0, H - band]) {
        for (let i = 0; i < 15; i++) {
          add("art", "Kente block", { x: r(i * bw), y: r(y), w: r(bw), h: r(band), fill: tone(i) });
          add("art", "Kente weave", { x: r(i * bw), y: r(y + band * (i % 2 ? .25 : .6)), w: r(bw), h: r(band * .15), fill: tone(i + 2) });
        }
      }
      break;
    }
    case "nazar": {
      const eye = (cx: number, cy: number, d: number) => {
        dot("Nazar", cx, cy, d, tone(0));
        dot("Nazar", cx, cy, d * .72, tone(1));
        dot("Nazar", cx, cy, d * .48, tone(2));
        dot("Nazar", cx, cy, d * .24, tone(3));
      };
      const big = Math.min(T * .26, H * .14);
      eye(T * 1.5, 2.4 + big / 2, big);
      for (const x of [T * .2, T * .8, T * 2.2, T * 2.8]) eye(x, 2.2 + big * .2, big * .4);
      break;
    }
    case "tulips": {
      const tulip = (cx: number, base: number, s: number, fill: string) => {
        add("art", "Stem", { x: r(cx - .2), y: r(base - s * 1.5), w: .4, h: r(s * 1.5), fill: tone(2) });
        add("art", "Leaf", { shape: "ellipse", x: r(cx - s * .1), y: r(base - s * .95), w: r(s * .3), h: r(s * .85), rotation: 28, fill: tone(2) });
        add("art", "Tulip petal", { shape: "ellipse", x: r(cx - s * .42), y: r(base - s * 2.05), w: r(s * .34), h: r(s * .72), rotation: -18, fill });
        add("art", "Tulip petal", { shape: "ellipse", x: r(cx + s * .08), y: r(base - s * 2.05), w: r(s * .34), h: r(s * .72), rotation: 18, fill });
        add("art", "Tulip", { shape: "ellipse", x: r(cx - s * .3), y: r(base - s * 2.15), w: r(s * .6), h: r(s * .8), fill });
      };
      const s = Math.min(5.5, 4 * k);
      const base = H - 2;
      [.14, .32, .5, .68, .86].forEach((t, i) => tulip(T + T * t, base - (i % 2) * s * .3, s * (i === 2 ? 1.15 : 1), tone(i % 2)));
      for (const panel of [0, 2]) [.25, .75].forEach((t, i) => tulip(panel * T + T * t, base, s * .85, tone(i)));
      break;
    }
  }
}
