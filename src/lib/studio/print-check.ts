import type { Layout, LabelSize } from "./layout";
import { SAFE_MARGIN } from "./layout";
import type { DesignContent } from "./types";

/** Extra artwork printed past the trim line, cut off after printing. */
export const BLEED_MM = 3;
/** Below this, a photo or logo looks soft in print; below the second, visibly pixelated. */
export const GOOD_DPI = 300;
export const LOW_DPI = 150;

export type PrintIssue =
  | { kind: "outside"; level: "error"; element: string }
  | { kind: "safe"; level: "warning"; element: string; mm: number }
  | { kind: "resolution"; level: "error" | "warning"; element: string; dpi: number }
  | { kind: "colour"; level: "warning"; colour: string };

export type PrintReport = { issues: PrintIssue[]; images: number; colours: number };

/** A readable name for an element in the list of issues. */
function nameOf(e: Layout["elements"][number]) {
  if (e.name) return e.name;
  if (e.field) return e.field;
  if (e.text) return e.text.length > 28 ? `${e.text.slice(0, 27)}…` : e.text;
  return e.type;
}

function hsv(hex: string) {
  const v = hex.replace("#", "");
  const full = v.length === 3 ? [...v].map((c) => c + c).join("") : v.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as [number, number, number];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

/**
 * Screens show RGB; presses print CMYK, which cannot reach very bright, saturated blues, greens,
 * purples and oranges. This flags those, so the client is not surprised by a duller print. Yellows
 * and dark or muted colours print as they look.
 */
export function mayShiftInCmyk(hex: string) {
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) return false;
  const { h, s, v } = hsv(hex);
  const yellow = h >= 40 && h <= 70;
  return !yellow && s >= .75 && v >= .7;
}

/** The colours the label uses: its palette, panel backgrounds, and every visible element's colours. */
function coloursOf(content: DesignContent, layout: Layout) {
  const found = new Set<string>([content.colors.primary, content.colors.secondary]);
  for (const c of Object.values(layout.backgrounds ?? {})) if (c) found.add(c);
  for (const e of layout.elements) {
    if (e.hidden) continue;
    for (const c of [e.color, e.fill, e.stroke, e.tint]) if (c) found.add(c);
  }
  return [...found].map((c) => c.toLowerCase());
}

/**
 * Checks the unit label before a print export: nothing important cut at the trim, texts and logos
 * inside the safe margin, images sharp enough at their printed size, and colours that may print
 * differently in CMYK. Shapes and backgrounds may run to the edge: the bleed extends them.
 */
export function checkPrint(content: DesignContent, layout: Layout, size: LabelSize, loaded: Map<string, HTMLImageElement | null>): PrintReport {
  const issues: PrintIssue[] = [];
  let images = 0;
  for (const e of layout.elements) {
    if (e.hidden || e.type === "shape") continue;
    const name = nameOf(e);
    const left = e.x;
    const top = e.y;
    const right = size.width - (e.x + e.w);
    const bottom = size.height - (e.y + e.h);
    const closest = Math.min(left, top, right, bottom);
    // A rotated element's box is only roughly where it prints, so it gets the margin check only.
    if (closest < -0.2 && !e.rotation) issues.push({ kind: "outside", level: "error", element: name });
    else if (closest < SAFE_MARGIN - 0.05) issues.push({ kind: "safe", level: "warning", element: name, mm: Math.max(0, Math.round(closest * 10) / 10) });

    if (e.type === "image" && e.src) {
      images++;
      const image = loaded.get(e.src);
      // Vector logos (SVG) are sharp at any size.
      if (!image || /\.svg($|\?)|^data:image\/svg/i.test(e.src)) continue;
      const dpi = Math.round(Math.min(image.naturalWidth / (e.w / 25.4), image.naturalHeight / (e.h / 25.4)));
      if (dpi < LOW_DPI) issues.push({ kind: "resolution", level: "error", element: name, dpi });
      else if (dpi < GOOD_DPI) issues.push({ kind: "resolution", level: "warning", element: name, dpi });
    }
  }
  const colours = coloursOf(content, layout);
  for (const colour of colours) if (mayShiftInCmyk(colour)) issues.push({ kind: "colour", level: "warning", colour });
  return { issues, images, colours: colours.length };
}

const MM_TO_PT = 72 / 25.4;

/** The artwork of a print PDF, read a few rows at a time. */
export type PrintSource = { width: number; height: number; read: (from: number, rows: number) => ImageData | Promise<ImageData> };

/** All the pixels of a picture. */
export const pixelsOf = (canvas: HTMLCanvasElement) => canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);

/** A finished picture as the artwork of a print PDF. */
export const printSource = (canvas: HTMLCanvasElement): PrintSource => ({
  width: canvas.width, height: canvas.height,
  read: (from, rows) => canvas.getContext("2d")!.getImageData(0, from, canvas.width, rows),
});

/** Rows drawn and compressed at once. */
const STRIP = 512;

/**
 * The artwork with its bleed for the PDF, without any loss: the RGB pixels compressed with Flate (like a
 * PNG), so small text and fine lines stay as sharp as they were drawn. In the bleed the pixels of the edge
 * run on, so no white line shows after cutting. It works strip by strip, which a phone's memory can hold.
 */
async function encodeImage(source: PrintSource, bleed: number) {
  const { width: w, height: h } = source;
  const line = (w + bleed * 2) * 3;
  const flate = typeof CompressionStream === "function" ? new CompressionStream("deflate") : null;
  const raw: Uint8Array<ArrayBuffer>[] = [];
  const done = flate ? new Response(flate.readable).arrayBuffer() : null;
  const writer = flate?.writable.getWriter();
  const put = async (rows: Uint8Array<ArrayBuffer>) => { if (writer) await writer.write(rows); else raw.push(rows); };
  /** The same row again and again: the bleed above and below. */
  const repeat = async (row: Uint8Array<ArrayBuffer>) => {
    const rows = new Uint8Array(line * bleed);
    for (let i = 0; i < bleed; i++) rows.set(row, i * line);
    await put(rows);
  };
  for (let from = 0; from < h; from += STRIP) {
    const count = Math.min(STRIP, h - from);
    const { data } = await source.read(from, count);
    const rows = new Uint8Array(line * count);
    for (let y = 0; y < count; y++) {
      for (let x = -bleed, j = y * line; x < w + bleed; x++, j += 3) {
        const i = (y * w + Math.min(Math.max(x, 0), w - 1)) * 4;
        // Transparent pixels print on white paper, so they are mixed with white.
        const a = data[i + 3]! / 255;
        rows[j] = Math.round(data[i]! * a + 255 * (1 - a));
        rows[j + 1] = Math.round(data[i + 1]! * a + 255 * (1 - a));
        rows[j + 2] = Math.round(data[i + 2]! * a + 255 * (1 - a));
      }
    }
    if (from === 0 && bleed) await repeat(rows.slice(0, line));
    await put(rows);
    if (from + count === h && bleed) await repeat(rows.slice(-line));
  }
  await writer?.close();
  return {
    width: w + bleed * 2, height: h + bleed * 2, filter: flate ? " /Filter /FlateDecode" : "",
    bytes: new Uint8Array(await (done ?? new Blob(raw).arrayBuffer())),
  };
}
/** Room around the bleed for the crop marks. */
const MARKS_MM = 10;

/**
 * A one-page print PDF: the artwork with its bleed as a lossless image, with TrimBox and BleedBox
 * set and crop marks at the trim, which is what printers expect. The colours stay RGB: the printer
 * converts them to CMYK with their press profile.
 */
export async function printPdf(source: PrintSource, size: LabelSize, title: string, bleedMm = BLEED_MM, pxPerMm = 0): Promise<Blob> {
  const image = await encodeImage(source, Math.round(bleedMm * pxPerMm));
  const pt = (mm: number) => Math.round(mm * MM_TO_PT * 1000) / 1000;
  const page = { w: size.width + (bleedMm + MARKS_MM) * 2, h: size.height + (bleedMm + MARKS_MM) * 2 };
  const trim = { x: bleedMm + MARKS_MM, y: bleedMm + MARKS_MM };
  const bleed = { x: MARKS_MM, y: MARKS_MM, w: size.width + bleedMm * 2, h: size.height + bleedMm * 2 };
  const box = (x: number, y: number, w: number, h: number) => `[${pt(x)} ${pt(y)} ${pt(x + w)} ${pt(y + h)}]`;

  // Crop marks: short lines in the margin, in line with the trim, kept clear of the bleed.
  const marks: string[] = [];
  const gap = bleedMm + 1;
  const len = MARKS_MM - 2;
  const xs = [trim.x, trim.x + size.width];
  const ys = [trim.y, trim.y + size.height];
  for (const x of xs) {
    marks.push(`${pt(x)} ${pt(trim.y - gap)} m ${pt(x)} ${pt(trim.y - gap - len)} l S`);
    marks.push(`${pt(x)} ${pt(trim.y + size.height + gap)} m ${pt(x)} ${pt(trim.y + size.height + gap + len)} l S`);
  }
  for (const y of ys) {
    marks.push(`${pt(trim.x - gap)} ${pt(y)} m ${pt(trim.x - gap - len)} ${pt(y)} l S`);
    marks.push(`${pt(trim.x + size.width + gap)} ${pt(y)} m ${pt(trim.x + size.width + gap + len)} ${pt(y)} l S`);
  }
  const stream = [
    "q", `${pt(bleed.w)} 0 0 ${pt(bleed.h)} ${pt(bleed.x)} ${pt(bleed.y)} cm`, "/Im0 Do", "Q",
    "q", "0.25 w", "0 0 0 1 K", ...marks, "Q",
  ].join("\n");

  const encoder = new TextEncoder();
  const safeTitle = title.replace(/[^\x20-\x7e]/g, "?").replace(/[()\\]/g, "\\$&").slice(0, 120);
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === "string" ? encoder.encode(chunk) : chunk;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (n: number, body: string | (Uint8Array | string)[]) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
    for (const piece of Array.isArray(body) ? body : [body]) push(piece);
    push("\nendobj\n");
  };

  push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pt(page.w)} ${pt(page.h)}] /BleedBox ${box(bleed.x, bleed.y, bleed.w, bleed.h)} /TrimBox ${box(trim.x, trim.y, size.width, size.height)} /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  object(4, [`<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8${image.filter} /Length ${image.bytes.length} >>\nstream\n`, image.bytes, "\nendstream"]);
  object(5, `<< /Length ${encoder.encode(stream).length} >>\nstream\n${stream}\nendstream`);
  object(6, `<< /Title (${safeTitle}) /Producer (OLIVED Studio) /CreationDate (D:${new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14)}Z) >>`);
  const xref = length;
  push(`xref\n0 7\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`);
  push(`trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
