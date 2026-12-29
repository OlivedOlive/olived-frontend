import { CARTON_DIVIDER, CARTON_GRID, CARTON_HEADROOM, CARTON_TARE, CARTON_WALLS, OIL_DENSITY, PER_CARTON, TARE, UNIT_SIZE } from "@/content/buyer-tools";
import { barcodeNumber, cartonNumber, ITF, itfElements, readCartonNumber } from "./barcode";
import { fontFamily } from "./fonts";
import { getPackaging } from "./label-artwork";
import type { Artwork, Carton, CartonSign, DesignContent } from "./types";

type ProductTemplate = Parameters<typeof getPackaging>[0];
export type CartonSize = { length: number; width: number; height: number };
export type CartonFace = "front" | "side" | "top";

export const CARTON_SIGNS: CartonSign[] = ["up", "fragile", "dry", "heat", "stack", "recycle"];
export const EMPTY_ARTWORK: Artwork = { font: "serif", panels: {} };

/** What is printed on every carton, in English: the language transport papers and warehouses use. */
const PRINT = {
  contents: "CONTENTS", lot: "LOT", bestBefore: "BEST BEFORE", net: "NET WEIGHT", gross: "GROSS WEIGHT", size: "SIZE", origin: "ORIGIN",
};

const material = (format: string) => (format === "PET" ? "pet" : format === "Tin" ? "tin" : "glass");
export const volumeText = (ml: number) => (ml >= 1000 ? `${ml / 1000} L` : `${ml} ml`);

/** The entry of a size table nearest in volume, and how much bigger or smaller the wanted volume is. */
function nearest<T>(table: Record<number, T>, ml: number): [T, number] {
  const known = Object.keys(table).map(Number).sort((a, b) => Math.abs(Math.log(a / ml)) - Math.abs(Math.log(b / ml)))[0]!;
  return [table[known]!, ml / known];
}

/** The carton the bottles need, in millimetres. An estimate: typical bottle sizes, walls and dividers (buyer-tools.ts). */
export function cartonFor(format: string, ml: number, cols: number, rows: number): CartonSize {
  const kind = material(format);
  const [unit, ratio] = nearest(UNIT_SIZE[kind]!, ml);
  const scale = Math.cbrt(ratio);
  const divider = kind === "glass" ? CARTON_DIVIDER : 0;
  const mm = (metres: number) => Math.ceil(metres * 1000);
  return {
    length: mm(cols * unit.width * scale + (cols - 1) * divider + CARTON_WALLS),
    width: mm(rows * unit.depth * scale + (rows - 1) * divider + CARTON_WALLS),
    height: mm(unit.height * scale + (kind === "glass" ? CARTON_HEADROOM.glass : CARTON_HEADROOM.other)),
  };
}

export const cartonSizeOf = (carton: Carton, template: ProductTemplate): CartonSize => {
  const { format, volume } = getPackaging(template);
  return carton.size ?? cartonFor(format, volume, carton.cols, carton.rows);
};

/** Weight of the oil, worked out from its density, and an estimate of the full carton. */
export function cartonWeights(carton: Pick<Carton, "cols" | "rows">, template: ProductTemplate) {
  const { format, volume } = getPackaging(template);
  const units = carton.cols * carton.rows;
  const net = units * (volume / 1000) * OIL_DENSITY;
  const [tare, ratio] = nearest(TARE[material(format)]!, volume);
  const round = (kg: number) => Math.round(kg * 10) / 10;
  return { net: round(net), gross: round(net + units * tare * Math.min(1.5, ratio) + CARTON_TARE) };
}

/** The first carton of a design: its brand, its product and its bottles, ready to change. */
export function defaultCarton(content: DesignContent, template: ProductTemplate & { variant?: { product: { name?: string } } }): Carton {
  const { volume } = getPackaging(template);
  const units = template.zones?.caseCount || PER_CARTON(volume);
  const grid = CARTON_GRID[units] ?? { cols: units, rows: 1 };
  const word = (key: string) => (content.fields[key] ?? "").replace(/\[[^\]]*\]/g, "").split("\n")[0]!.trim();
  const barcode = barcodeNumber(content.fields.barcode ?? "");
  const lot = content.fields.lot ?? "";
  return {
    ...grid, board: "kraft", ink: "#1c1a16",
    ...(content.artwork?.logo ? { logo: content.artwork.logo } : {}),
    title: word("brandName").slice(0, 120),
    subtitle: (word("productName") || template.variant?.product.name || "").slice(0, 160),
    note: (content.artwork?.panels.case?.front?.text ?? "").slice(0, 300),
    gtin: barcode ? cartonNumber(barcode) : "",
    lot: /\[/.test(lot) ? "" : lot.replace(/^\s*(lot|charge|lote|lotto)\s*(no\.?|nr\.?|n°)?\s*[:.]?\s*/i, "").slice(0, 60),
    bestBefore: "",
    signs: template.kind === "TIN" || getPackaging(template).format === "PET" ? ["up", "dry", "heat"] : ["up", "fragile", "dry", "heat"],
  };
}

const BOARD = { kraft: "#c79f72", white: "#f7f5f0" };
export const boardColour = (carton: Carton, content: DesignContent) => (carton.board === "brand" ? content.colors.primary : BOARD[carton.board]);

/** The size of a bar, in millimetres, that a panel has room for. */
const barFor = (panel: number) => Math.min(ITF.max, Math.max(ITF.min, (panel - 2 * ITF.frame - 12) / (ITF.modules + 2 * ITF.quiet)));

/** Where the barcode goes and how big: the short side, or the long one when the short side is too narrow. */
export function cartonCode(carton: Carton, size: CartonSize) {
  const number = readCartonNumber(carton.gtin);
  const side = barFor(size.width);
  const onSide = side >= ITF.direct;
  const bar = onSide ? side : Math.max(side, barFor(size.length));
  return { number, face: (onSide || barFor(size.length) <= side ? "side" : "front") as CartonFace, bar, label: bar < ITF.direct };
}

/** One sign of ISO 780 (and the recycling mark for corrugated board) in a square of `s`, drawn with lines. */
function drawSign(ctx: CanvasRenderingContext2D, sign: CartonSign, x: number, y: number, s: number, ink: string, stack?: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = ctx.fillStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.lineJoin = ctx.lineCap = "round";
  const path = (d: string, fill = false) => (fill ? ctx.fill(new Path2D(d)) : ctx.stroke(new Path2D(d)));
  if (sign === "up") {
    for (const left of [0, 11]) path(`M${left + 6.5} 2.5l4.2 5.6h-2.6V18h-3.2V8.1H${left + 2.3}z`, true);
    path("M2 21.5h20");
  } else if (sign === "fragile") {
    path("M6.5 2.5h11l-.7 6.2c-.3 3-2 5-4 5.4v5.4h3.4v2H7.8v-2h3.4v-5.4c-2-.4-3.7-2.4-4-5.4z", true);
  } else if (sign === "dry") {
    path("M2.5 13a9.5 7 0 0 1 19 0c-1-1-2.3-1.4-3.2-1.400S16 12 15.2 13c-.8-1-2-1.4-3.2-1.400S9.6 12 8.8 13c-.8-1-2-1.4-3.1-1.400S3.5 12 2.5 13z", true);
    path("M12 12v7.500a2 2 0 0 0 4 0");
    path("M5 1.500v2.500M10 .8v2.500M15 .8v2.500M19.5 1.500v2.5");
  } else if (sign === "heat") {
    path("M8 7.500a4 4 0 0 1 8 0z", true);
    path("M12 .8v1.600M6.6 2.600l1.1 1.200M17.4 2.600l-1.1 1.200M4.8 6.900h1.500M17.7 6.900h1.5");
    path("M3 11.500l9-2.5 9 2.500M5.5 12.500v9h13v-9M9 16l6 3.500M15 16l-6 3.5");
  } else if (sign === "stack") {
    path("M5 16.500h14v5.500H5zM5 2h14v5.500H5z", true);
    path("M5 9.500h14v5H5z");
    ctx.font = `700 4.4px ${fontFamily("roboto-condensed")}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "ltr";
    ctx.fillText(String(stack ?? "n"), 12, 12.2);
  } else {
    path("M12 2.500l4.2 6.900M12 2.500L7.8 9.400M18.2 12.600l3.3 5.600a1.4 1.4 0 0 1-1.2 2.100h-6.600M5.8 12.600l-3.3 5.600a1.4 1.4 0 0 0 1.2 2.100h6.6");
    path("M14.2 8.800l2.6 1.4.6-3zM15 18.200l-2.2 2.1 2.2 2.100zM3.9 12.300l2.7-.7.8 2.900z", true);
  }
  ctx.restore();
}

/** Lines of a text in a width, at the current font. */
function rowsOf(ctx: CanvasRenderingContext2D, text: string, width: number) {
  return text.split("\n").flatMap((paragraph) => {
    const rows = [""];
    for (const word of paragraph.split(/\s+/)) {
      const next = rows.at(-1) ? `${rows.at(-1)} ${word}` : word;
      if (rows.at(-1) && ctx.measureText(next).width > width) rows.push(word);
      else rows[rows.length - 1] = next;
    }
    return rows;
  });
}

/** The biggest size, up to `size`, at which the text takes at most `lines` lines of the width. */
function fitText(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, width: number, lines: number) {
  const font = (s: number) => { ctx.font = `${weight} ${s}px ${fontFamily("roboto-condensed")}`; };
  let s = size;
  for (; s > size * .3; s *= .94) {
    font(s);
    const rows = rowsOf(ctx, text, width);
    if (rows.length <= lines && rows.every((row) => ctx.measureText(row).width <= width)) return { size: s, rows };
  }
  font(s);
  return { size: s, rows: rowsOf(ctx, text, width).slice(0, lines) };
}

function drawCode(ctx: CanvasRenderingContext2D, digits: string, bar: number, centre: number, bottom: number, white: boolean) {
  const inner = (ITF.modules + 2 * ITF.quiet) * bar;
  const x = centre - inner / 2;
  const y = bottom - ITF.height;
  const f = ITF.frame;
  if (white) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - f - 3, y - f - 3, inner + 2 * f + 6, ITF.height + 2 * f + 14);
  }
  ctx.fillStyle = "#000000";
  ctx.fillRect(x - f, y - f, inner + 2 * f, f);
  ctx.fillRect(x - f, bottom, inner + 2 * f, f);
  ctx.fillRect(x - f, y - f, f, ITF.height + 2 * f);
  ctx.fillRect(x + inner, y - f, f, ITF.height + 2 * f);
  let at = x + ITF.quiet * bar;
  itfElements(digits).forEach((modules, n) => {
    if (n % 2 === 0) ctx.fillRect(at, y, modules * bar, ITF.height);
    at += modules * bar;
  });
  ctx.font = `500 6px ${fontFamily("roboto-condensed")}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(`${digits[0]} ${digits.slice(1, 3)} ${digits.slice(3, 8)} ${digits.slice(8, 13)} ${digits[13]}`, centre, bottom + f + 6.5);
  return y - f - (white ? 3 : 0);
}

type Drawing = { carton: Carton; content: DesignContent; template: ProductTemplate; logo?: HTMLImageElement };

/** Draws one face with its top-left corner at 0, 0; the canvas is scaled to millimetres. */
export function drawCartonFace(ctx: CanvasRenderingContext2D, face: CartonFace, { carton, template, logo }: Drawing) {
  const size = cartonSizeOf(carton, template);
  const { volume } = getPackaging(template);
  const code = cartonCode(carton, size);
  const units = `${carton.cols * carton.rows} × ${volumeText(volume)}`;
  const w = face === "side" ? size.width : size.length;
  const h = face === "top" ? size.width : size.height;
  const pad = Math.max(8, Math.min(w, h) * .07);
  const { ink } = carton;
  const say = (text: string, x: number, y: number, align: CanvasTextAlign = "center") => {
    ctx.direction = /^[^A-Za-z\u0600-\u06FF]*[\u0600-\u06FF]/.test(text) ? "rtl" : "ltr";
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  };
  const picture = (boxW: number, boxH: number, x: number, y: number) => {
    if (!logo) return 0;
    const scale = Math.min(boxW / logo.naturalWidth, boxH / logo.naturalHeight);
    ctx.drawImage(logo, x - logo.naturalWidth * scale / 2, y, logo.naturalWidth * scale, logo.naturalHeight * scale);
    return logo.naturalHeight * scale;
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = ink;

  if (face === "top") {
    // The flaps meet in the middle under the tape: the brand is printed on each half.
    const half = h / 2 - 28;
    if (carton.title && half > 14) {
      ctx.globalAlpha = .9;
      const { size: s, rows } = fitText(ctx, carton.title, 700, Math.min(half * .5, w * .1), w - 2 * pad, 1);
      say(rows[0]!, w / 2, half / 2 + s * .5 + 4);
    }
    ctx.restore();
    return;
  }

  let bottom = h - pad;
  if (code.number.ok && code.face === face) bottom = drawCode(ctx, code.number.digits, code.bar, w / 2, h - 32, carton.board === "brand") - 5;
  ctx.fillStyle = ink;

  if (face === "front") {
    const signs = CARTON_SIGNS.filter((sign) => carton.signs.includes(sign));
    const s = Math.min(26, (w * .62) / Math.max(4, signs.length), h * .12);
    const foot = fitText(ctx, units, 700, Math.min(h * .085, 22), w * .34, 1);
    say(units, pad, bottom - s / 2 + foot.size * .35, "left");
    signs.forEach((sign, n) => drawSign(ctx, sign, w - pad - (signs.length - n) * s * 1.18 + s * .18, bottom - s, s, ink, carton.stack));
    const room = bottom - s - pad * 1.6;
    // Logo, brand, product and note, one under the other, in the middle of what is left.
    const parts: { height: number; draw: (y: number) => void }[] = [];
    if (logo) {
      const boxH = room * (carton.title ? .42 : .6);
      const scale = Math.min((w - 2 * pad) * .7 / logo.naturalWidth, boxH / logo.naturalHeight);
      parts.push({ height: logo.naturalHeight * scale, draw: (y) => void picture((w - 2 * pad) * .7, boxH, w / 2, y) });
    }
    const words = (text: string, weight: number, max: number, lines: number) => {
      if (!text.trim()) return;
      // One line when that stays big enough, otherwise two.
      const one = fitText(ctx, text, weight, max, w - 2 * pad, 1);
      const fit = one.rows.length === 1 && one.size > max * .55 ? one : fitText(ctx, text, weight, max, w - 2 * pad, lines);
      parts.push({
        height: fit.rows.length * fit.size * 1.12,
        draw: (y) => {
          ctx.font = `${weight} ${fit.size}px ${fontFamily("roboto-condensed")}`;
          fit.rows.forEach((row, n) => say(row, w / 2, y + fit.size * (.86 + n * 1.12)));
        },
      });
    };
    words(carton.title, 700, room * .24, 2);
    words(carton.subtitle, 500, room * .095, 2);
    words(carton.note, 400, room * .062, 3);
    const gap = room * .055;
    const total = parts.reduce((sum, part) => sum + part.height, 0) + gap * Math.max(0, parts.length - 1);
    let y = pad + Math.max(0, (room - total) / 2);
    for (const part of parts) {
      part.draw(y);
      y += part.height + gap;
    }
  } else {
    const weights = cartonWeights(carton, template);
    const kg = (value: number) => `${value.toFixed(1)} kg`;
    const facts: [string, string][] = [
      [PRINT.contents, units],
      ...(carton.lot.trim() ? [[PRINT.lot, carton.lot.trim()] as [string, string]] : []),
      ...(carton.bestBefore.trim() ? [[PRINT.bestBefore, carton.bestBefore.trim()] as [string, string]] : []),
      [PRINT.net, kg(carton.netKg ?? weights.net)],
      ...(carton.grossKg ? [[PRINT.gross, kg(carton.grossKg)] as [string, string]] : []),
      [PRINT.size, `${size.length} × ${size.width} × ${size.height} mm`],
      [PRINT.origin, "Tunisia"],
    ];
    const heading = [carton.title, carton.subtitle].filter((text) => text.trim());
    const line = Math.min(19, (bottom - pad) / (facts.length + heading.length * 1.4 + .6));
    let y = pad;
    heading.forEach((text, n) => {
      const fit = fitText(ctx, text, n ? 500 : 700, line * (n ? .78 : 1.15), w - 2 * pad, 1);
      say(fit.rows[0]!, pad, y + fit.size * .86, "left");
      y += line * (n ? 1.1 : 1.4);
    });
    y += line * .3;
    ctx.strokeStyle = ink;
    ctx.lineWidth = .4;
    for (const [name, value] of facts) {
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(w - pad, y);
      ctx.stroke();
      ctx.font = `500 ${line * .44}px ${fontFamily("roboto-condensed")}`;
      say(name, pad, y + line * .68, "left");
      const fit = fitText(ctx, value, 700, line * .6, (w - 2 * pad) * .62, 1);
      say(fit.rows[0]!, w - pad, y + line * .68 + (fit.size - line * .6) * .2, "right");
      y += line;
    }
  }
  ctx.restore();
}

/** The typeface and the logo, loaded before anything is drawn. */
export async function loadCartonArt(carton: Carton) {
  const family = fontFamily("roboto-condensed");
  await Promise.all([400, 500, 700].map((weight) => document.fonts.load(`${weight} 40px ${family}`, `${carton.title}${carton.subtitle}${carton.note}A`).catch(() => [])));
  if (!carton.logo) return undefined;
  const logo = new Image();
  logo.src = carton.logo;
  try {
    await logo.decode();
    // An SVG without a size of its own has none to draw at.
    return logo.naturalWidth ? logo : undefined;
  } catch {
    return undefined;
  }
}

/** One face as a picture for the 3D carton, on its board. */
export function cartonFaceCanvas(face: CartonFace, drawing: Drawing) {
  const size = cartonSizeOf(drawing.carton, drawing.template);
  const w = face === "side" ? size.width : size.length;
  const h = face === "top" ? size.width : size.height;
  const px = 1400 / Math.max(w, h);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * px));
  canvas.height = Math.max(1, Math.round(h * px));
  const ctx = canvas.getContext("2d")!;
  paintBoard(ctx, canvas.width, canvas.height, boardColour(drawing.carton, drawing.content), px);
  ctx.save();
  ctx.scale(px, px);
  drawCartonFace(ctx, face, drawing);
  if (face === "top") {
    ctx.fillStyle = "rgba(60,40,15,.35)";
    ctx.fillRect(0, h / 2 - .5, w, 1);
    // The clear tape that closes the flaps.
    ctx.fillStyle = "rgba(255,248,228,.42)";
    ctx.fillRect(0, h / 2 - 25, w, 50);
  }
  ctx.restore();
  return canvas;
}

/** Corrugated board: its colour, fine vertical flutes and a few paper fibres, the same every time. */
function paintBoard(ctx: CanvasRenderingContext2D, w: number, h: number, colour: string, px: number) {
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(70,45,15,.035)";
  for (let x = 0; x < w; x += 7 * px) ctx.fillRect(x, 0, 3 * px, h);
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 1400; n++) {
    ctx.fillStyle = random() > .5 ? "rgba(255,240,210,.10)" : "rgba(60,38,12,.09)";
    ctx.fillRect(random() * w, random() * h, (1 + random() * 5) * px, .35 * px);
  }
}

const GLUE = 35;
/** The flat carton (FEFCO 0201): four walls in a row, a glue flap, and closing flaps of half the width. */
export function cartonNet({ length: l, width: w, height: h }: CartonSize) {
  return { width: GLUE + 2 * (l + w), height: h + w, glue: GLUE, flap: w / 2 };
}

/**
 * The flat carton with its print, its cut lines (full) and its folds (dashed). For print the board is not
 * painted, unless its colour is printed. Bars fall on whole pixels, so the barcode stays sharp.
 */
export function cartonNetCanvas(drawing: Drawing, forPrint: boolean) {
  const { carton, content, template } = drawing;
  const size = cartonSizeOf(carton, template);
  const net = cartonNet(size);
  const { bar } = cartonCode(carton, size);
  let px = 2 / bar;
  const area = net.width * net.height;
  const limit = forPrint ? 16e6 : 2.6e6;
  while (area * (px + 2 / bar) ** 2 <= limit) px += 2 / bar;
  if (area * px * px > 16e6) px = Math.sqrt(16e6 / area);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(net.width * px);
  canvas.height = Math.round(net.height * px);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = forPrint ? "#ffffff" : "#00000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(px, px);
  const { length: l, width: w, height: h } = size;
  const walls = [{ x: GLUE, w: l, face: "front" }, { x: GLUE + l, w, face: "side" }, { x: GLUE + l + w, w: l, face: "front" }, { x: GLUE + 2 * l + w, w, face: "side" }] as const;
  const slot = Math.min(3, w * .02);
  const outline = new Path2D();
  outline.moveTo(GLUE, net.flap);
  for (const wall of walls) {
    outline.lineTo(wall.x + slot, net.flap - 4);
    outline.lineTo(wall.x + slot, 0);
    outline.lineTo(wall.x + wall.w - slot, 0);
    outline.lineTo(wall.x + wall.w - slot, net.flap - 4);
    outline.lineTo(wall.x + wall.w, net.flap);
  }
  for (const wall of [...walls].reverse()) {
    outline.lineTo(wall.x + wall.w, net.flap + h);
    outline.lineTo(wall.x + wall.w - slot, net.flap + h + 4);
    outline.lineTo(wall.x + wall.w - slot, net.height);
    outline.lineTo(wall.x + slot, net.height);
    outline.lineTo(wall.x + slot, net.flap + h + 4);
  }
  outline.lineTo(GLUE, net.flap + h);
  outline.lineTo(0, net.flap + h - 12);
  outline.lineTo(0, net.flap + 12);
  outline.closePath();
  if (!forPrint || carton.board === "brand") {
    ctx.fillStyle = boardColour(carton, content);
    ctx.fill(outline);
  }
  for (const wall of walls) {
    ctx.save();
    // The print starts on a whole pixel, for the bars.
    ctx.translate(Math.round(wall.x * px) / px, Math.round(net.flap * px) / px);
    drawCartonFace(ctx, wall.face, drawing);
    ctx.restore();
  }
  // The brand on the long flaps, which close on top.
  for (const wall of walls.filter(({ face }) => face === "front")) {
    ctx.save();
    ctx.translate(wall.x, 0);
    ctx.beginPath();
    ctx.rect(0, 0, wall.w, net.flap);
    ctx.clip();
    drawCartonFace(ctx, "top", drawing);
    ctx.restore();
  }
  const dark = !forPrint && carton.board === "brand";
  ctx.strokeStyle = forPrint ? "#e6007e" : dark ? "#ffffff" : "#5b4322";
  ctx.lineWidth = Math.max(.35, 1 / px);
  ctx.stroke(outline);
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  for (const y of [net.flap, net.flap + h]) { ctx.moveTo(GLUE, y); ctx.lineTo(net.width, y); }
  for (const wall of walls) { ctx.moveTo(wall.x, net.flap); ctx.lineTo(wall.x, net.flap + h); }
  ctx.stroke();
  return { canvas, net };
}
