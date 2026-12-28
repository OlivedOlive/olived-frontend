import { FACES, LABEL_SIZE, WRAP_PANEL_WIDTH } from "./label-artwork";
import { LABEL_COLOURS, type LabelColour } from "./label-colours";
import type { PanelFace } from "./types";

/** Packs whose front is wider than the narrow panel of a glass bottle: its width for its height. */
const WIDE_FRONT: Record<string, number> = { Tin: 0.72, PET: 0.88 };
/** The words follow the width of a bottle label; a wide front has room for smaller ones. */
const MAX_EM = { withLogo: LABEL_SIZE * 0.43, alone: LABEL_SIZE * 0.6 };
const sizeLabel = (ml: number) => (ml >= 1000 ? `${ml / 1000} L` : `${ml} ml`);

/** Words of a line broken to fit a width. */
function breakLines(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Sets the largest font up to `size` at which the text keeps to `max` lines inside the width, and gives those lines, about
 * equally long. A text that still does not fit at a third of the size keeps its first lines.
 */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number, font: (px: number) => string, size: number) {
  let px = size;
  let lines: string[] = [];
  for (; ; px *= 0.94) {
    ctx.font = font(px);
    lines = breakLines(ctx, text, width);
    if (px < size / 3 || (lines.length <= max && lines.every((line) => ctx.measureText(line).width <= width))) break;
  }
  for (let narrow = width * 0.95; lines.length > 1 && narrow > width * 0.4; narrow *= 0.95) {
    const next = breakLines(ctx, text, narrow);
    if (next.length !== lines.length || next.some((line) => ctx.measureText(line).width > narrow)) break;
    lines = next;
  }
  return { lines: lines.slice(0, max), px };
}

/** The six faces of the label: the front carries the logo and the words, the others the colour. */
export function drawFaces(colour: LabelColour, logo: HTMLImageElement | null, brand: string, product: string, volume: number, format: string) {
  const { paper, ink, line } = LABEL_COLOURS[colour];
  const faces: Partial<Record<PanelFace, HTMLCanvasElement>> = {};
  for (const face of FACES) {
    const canvas = document.createElement("canvas");
    const wide = face === "top" || face === "bottom";
    canvas.width = wide ? LABEL_SIZE : face === "front" && WIDE_FRONT[format] ? Math.round(LABEL_SIZE * WIDE_FRONT[format]) : WRAP_PANEL_WIDTH;
    canvas.height = LABEL_SIZE;
    const ctx = canvas.getContext("2d");
    faces[face] = canvas;
    if (!ctx) continue;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (face !== "front") continue;
    const w = canvas.width;
    const h = canvas.height;
    const em = Math.min(w, logo ? MAX_EM.withLogo : MAX_EM.alone);
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    let y = h * 0.1;
    if (logo) {
      const ratio = logo.naturalWidth / logo.naturalHeight || 1;
      let lw = w * 0.72;
      let lh = lw / ratio;
      if (lh > h * 0.3) {
        lh = h * 0.3;
        lw = lh * ratio;
      }
      ctx.drawImage(logo, (w - lw) / 2, y, lw, lh);
      y += lh + h * 0.06;
    } else {
      y = h * 0.3;
    }
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const name = wrap(ctx, brand.trim(), w * 0.84, 2, (px) => `bold ${px}px Georgia, serif`, em * 0.2);
    for (const text of name.lines) {
      ctx.fillText(text, w / 2, y);
      y += name.px * 1.15;
    }
    ctx.fillStyle = line;
    ctx.fillRect(w * 0.3, y + 6, w * 0.4, 2);
    y += 22;
    ctx.fillStyle = ink;
    const kind = wrap(ctx, product.trim(), w * 0.84, 3, (px) => `italic ${px}px Georgia, serif`, em * 0.11);
    for (const text of kind.lines) {
      ctx.fillText(text, w / 2, y);
      y += kind.px * 1.27;
    }
    ctx.font = `bold ${em * 0.14}px Georgia, serif`;
    ctx.fillText(sizeLabel(volume), w / 2, h * 0.86);
  }
  return faces;
}
